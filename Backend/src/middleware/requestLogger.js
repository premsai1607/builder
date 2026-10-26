export function requestLogger(req, res, next) {
  const start = Date.now();
  const { method, originalUrl, ip } = req;

  res.on('finish', () => {
    const duration = Date.now() - start;
    const statusCode = res.statusCode;
    const tenantSlug = req.headers['x-tenant-slug'] || req.headers['x-company-slug'] || '-';

    const color = statusCode >= 500 ? '\x1b[31m' : statusCode >= 400 ? '\x1b[33m' : '\x1b[32m';
    const reset = '\x1b[0m';

    console.log(
      `[${new Date().toISOString()}] ${method} ${originalUrl} ${color}${statusCode}${reset} ${duration}ms [Tenant: ${tenantSlug}] [IP: ${ip}]`
    );
  });

  next();
}
