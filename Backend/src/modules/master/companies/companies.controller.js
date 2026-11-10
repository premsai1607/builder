import * as companyService from './companies.service.js';

export async function createCompany(req, res, next) {
  try {
    const result = await companyService.createCompany({
      ...req.body,
      adminId: req.superAdmin.id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.status(201).json({
      success: true,
      message: 'Company and isolated database provisioned successfully',
      data: result
    });
  } catch (err) {
    next(err);
  }
}

export async function listCompanies(req, res, next) {
  try {
    const result = await companyService.listCompanies(req.query);
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    next(err);
  }
}

export async function getCompany(req, res, next) {
  try {
    const result = await companyService.getCompanyByIdOrSlug(req.params.idOrSlug);
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    next(err);
  }
}

export async function updateCompany(req, res, next) {
  try {
    const result = await companyService.updateCompany(req.params.idOrSlug, req.body, {
      adminId: req.superAdmin.id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      message: 'Company updated successfully',
      data: { company: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function suspendCompany(req, res, next) {
  try {
    const reason = req.body?.reason;
    const result = await companyService.suspendCompany(req.params.idOrSlug, reason, {
      adminId: req.superAdmin.id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      message: 'Company has been suspended',
      data: { company: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function activateCompany(req, res, next) {
  try {
    const result = await companyService.activateCompany(req.params.idOrSlug, {
      adminId: req.superAdmin.id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      message: 'Company has been activated',
      data: { company: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteCompany(req, res, next) {
  try {
    const dropDatabase = req.query.dropDatabase === 'true';
    const result = await companyService.deleteCompany(req.params.idOrSlug, {
      dropDatabase,
      adminId: req.superAdmin.id,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    });

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function listTenantAdmins(req, res, next) {
  try {
    const result = await companyService.listTenantAdmins(req.params.idOrSlug);
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    next(err);
  }
}

export async function resetTenantAdminPassword(req, res, next) {
  try {
    const result = await companyService.resetTenantAdminPassword(
      req.params.idOrSlug,
      req.params.userId || req.body?.userId,
      req.body.password,
      {
        adminId: req.superAdmin.id,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent']
      }
    );

    res.status(200).json({
      success: true,
      message: `Password successfully updated for tenant admin (${result.email})`,
      data: { user: result }
    });
  } catch (err) {
    next(err);
  }
}

