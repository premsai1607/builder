import { AppError } from '../errors/index.js';
import { env } from '../config/env.js';

export function errorHandler(err, req, res, next) {
  // If response has already started sending, delegate to default express handler
  if (res.headersSent) {
    return next(err);
  }

  // Handle known AppErrors
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.name,
        message: err.message,
        details: err.details || null
      }
    });
  }

  // Handle Prisma Known Request Errors
  if (err.code && typeof err.code === 'string' && err.code.startsWith('P')) {
    let statusCode = 400;
    let message = 'Database error occurred';

    if (err.code === 'P2002') {
      statusCode = 409;
      const target = err.meta?.target || 'field';
      message = `Unique constraint violation on ${Array.isArray(target) ? target.join(', ') : target}`;
    } else if (err.code === 'P2025') {
      statusCode = 404;
      message = 'Requested record was not found';
    } else if (err.code === 'P2003') {
      statusCode = 400;
      message = 'Foreign key constraint violation';
    }

    return res.status(statusCode).json({
      success: false,
      error: {
        code: `PRISMA_${err.code}`,
        message,
        details: env.NODE_ENV === 'development' ? err.meta : null
      }
    });
  }

  // Handle JWT verification errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Invalid authorization token'
      }
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      error: {
        code: 'TOKEN_EXPIRED',
        message: 'Authorization token has expired'
      }
    });
  }

  // Handle Body Parsing / Syntax Errors
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON payload'
      }
    });
  }

  // Unexpected / 500 Errors
  console.error('[UnhandledError]', err);

  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred. Please try again later.',
      details: env.NODE_ENV === 'development' ? err.message : null,
      stack: env.NODE_ENV === 'development' ? err.stack : undefined
    }
  });
}
