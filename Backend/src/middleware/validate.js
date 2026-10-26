import { ValidationError } from '../errors/index.js';

/**
 * Middleware factory for validating request parameters, query, and body using Zod schemas
 */
export function validate(schema) {
  return (req, res, next) => {
    try {
      const parsed = schema.parse({
        params: req.params,
        query: req.query,
        body: req.body
      });

      // Assign parsed & sanitized values back to request
      if (parsed.params) req.params = parsed.params;
      if (parsed.query) req.query = parsed.query;
      if (parsed.body) req.body = parsed.body;

      next();
    } catch (err) {
      if (err.errors) {
        const issues = err.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message
        }));
        return next(new ValidationError('Input validation failed', issues));
      }
      next(err);
    }
  };
}
