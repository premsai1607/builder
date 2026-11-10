import * as adminService from './admins.service.js';

export async function createAdmin(req, res, next) {
  try {
    const admin = await adminService.createAdmin(req.body, req.admin?.id);
    res.status(201).json({
      success: true,
      message: 'Super Admin created successfully',
      data: { admin }
    });
  } catch (err) {
    next(err);
  }
}

export async function listAdmins(req, res, next) {
  try {
    const result = await adminService.listAdmins(req.query);
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    next(err);
  }
}

export async function getAdmin(req, res, next) {
  try {
    const admin = await adminService.getAdminById(req.params.id);
    res.status(200).json({
      success: true,
      data: { admin }
    });
  } catch (err) {
    next(err);
  }
}

export async function updateAdmin(req, res, next) {
  try {
    const admin = await adminService.updateAdmin(req.params.id, req.body, req.admin?.id);
    res.status(200).json({
      success: true,
      message: 'Super Admin updated successfully',
      data: { admin }
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdmin(req, res, next) {
  try {
    const result = await adminService.deleteAdmin(req.params.id, req.admin?.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
