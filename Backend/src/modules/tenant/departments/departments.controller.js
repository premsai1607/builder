import * as deptService from './departments.service.js';

export async function createDepartment(req, res, next) {
  try {
    const result = await deptService.createDepartment(req.tenantDb, req.body);
    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: { department: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function listDepartments(req, res, next) {
  try {
    const result = await deptService.listDepartments(req.tenantDb);
    res.status(200).json({
      success: true,
      data: { departments: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function getDepartment(req, res, next) {
  try {
    const result = await deptService.getDepartmentById(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      data: { department: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteDepartment(req, res, next) {
  try {
    const result = await deptService.deleteDepartment(req.tenantDb, req.params.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
