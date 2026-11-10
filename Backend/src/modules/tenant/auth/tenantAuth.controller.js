import * as authService from './tenantAuth.service.js';

export async function login(req, res, next) {
  try {
    const { email, password, companySlug } = req.body;
    const ipAddress = req.ip;

    const result = await authService.loginTenantUser({
      email,
      password,
      companySlug: companySlug || req.headers['x-tenant-slug'] || req.tenantSlug,
      ipAddress
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    });
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req, res, next) {
  try {
    res.status(200).json({
      success: true,
      data: {
        user: req.tenantUser,
        company: {
          name: req.company.name,
          slug: req.company.slug,
          plan: req.company.plan
        }
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const result = await authService.changeTenantUserPassword(
      req.tenantDb,
      req.tenantUser.id,
      req.body
    );
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
