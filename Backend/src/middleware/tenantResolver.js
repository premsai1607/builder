import jwt from 'jsonwebtoken';
import { masterPrisma } from '../database/masterClient.js';
import { COMPANY_STATUS } from '../config/constants.js';
import { BadRequestError, NotFoundError, ForbiddenError, AppError } from '../errors/index.js';

// In-memory cache for company metadata to avoid master DB round-trips on every request (TTL: 30s)
const companyCache = new Map();
const CACHE_TTL_MS = 30000;

export function invalidateCompanyCache(slug) {
  if (slug) {
    companyCache.delete(slug.toLowerCase().trim());
  } else {
    companyCache.clear();
  }
}

/**
 * Extracts company slug from multiple incoming request vectors:
 * 1. Headers: 'x-tenant-slug' or 'x-company-slug'
 * 2. URL parameters: :tenantSlug or :companySlug
 * 3. Query string: ?tenantSlug= or ?companySlug=
 * 4. Host subdomain: e.g. acme.myplatform.com -> acme
 */
export function extractTenantSlug(req) {
  // 1. Header extraction
  const headerSlug = req.headers['x-tenant-slug'] || req.headers['x-company-slug'];
  if (headerSlug && typeof headerSlug === 'string' && headerSlug.trim()) {
    return headerSlug.trim().toLowerCase();
  }

  // 2. JWT Authorization token extraction fallback
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.decode(token);
      if (decoded?.companySlug) {
        return decoded.companySlug.toLowerCase().trim();
      }
    } catch {
      // ignore decoding error
    }
  }

  // 3. URL params
  if (req.params?.tenantSlug) return req.params.tenantSlug.toLowerCase().trim();
  if (req.params?.companySlug) return req.params.companySlug.toLowerCase().trim();

  // 3. Query params
  if (req.query?.tenantSlug) return String(req.query.tenantSlug).toLowerCase().trim();
  if (req.query?.companySlug) return String(req.query.companySlug).toLowerCase().trim();

  // 4. Subdomain extraction
  const host = req.headers['host'] || '';
  const cleanHost = host.split(':')[0]; // strip port
  const parts = cleanHost.split('.');

  // If host is something like "acme.platform.com" (3+ parts and not localhost / ip)
  if (parts.length >= 3 && !/^\d+\.\d+\.\d+\.\d+$/.test(cleanHost)) {
    const subdomain = parts[0].toLowerCase();
    const ignoredSubdomains = ['www', 'api', 'admin', 'master', 'app'];
    if (!ignoredSubdomains.includes(subdomain)) {
      return subdomain;
    }
  }

  return null;
}

/**
 * Tenant resolution middleware:
 * Identifies tenant, verifies status in Master DB, attaches req.company
 */
export async function resolveTenant(req, res, next) {
  try {
    const slug = extractTenantSlug(req);

    if (!slug) {
      throw new BadRequestError(
        "Missing tenant identifier. Provide 'X-Tenant-Slug' header or company subdomain."
      );
    }

    const now = Date.now();
    let company = null;
    const cached = companyCache.get(slug);

    if (cached && now - cached.timestamp < CACHE_TTL_MS) {
      company = cached.data;
    } else {
      company = await masterPrisma.company.findUnique({
        where: { slug }
      });

      if (!company) {
        throw new NotFoundError(`Tenant company with slug '${slug}' not found.`);
      }

      companyCache.set(slug, { data: company, timestamp: now });
    }

    // Enforce Company Status
    if (company.status === COMPANY_STATUS.SUSPENDED) {
      throw new ForbiddenError(
        `Company account '${company.name}' is currently suspended. ${company.suspendedReason ? `Reason: ${company.suspendedReason}` : 'Please contact your administrator.'}`
      );
    }

    if (company.status === COMPANY_STATUS.PROVISIONING) {
      throw new AppError(
        `Company '${company.name}' is being configured. Please try again in a few moments.`,
        423
      );
    }

    if (company.status === COMPANY_STATUS.FAILED) {
      throw new AppError(
        `Company database provisioning failed. Please contact platform support.`,
        500
      );
    }

    if (company.status === COMPANY_STATUS.DEACTIVATED) {
      throw new ForbiddenError(`Company '${company.name}' has been deactivated.`);
    }

    // Attach company and slug to request context
    req.tenantSlug = slug;
    req.company = company;

    next();
  } catch (err) {
    next(err);
  }
}
