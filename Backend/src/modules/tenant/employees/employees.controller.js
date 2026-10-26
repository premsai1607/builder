import * as employeeService from './employees.service.js';

export async function createEmployee(req, res, next) {
  try {
    const result = await employeeService.createEmployee(
      req.tenantDb,
      req.company,
      req.body,
      req.tenantUser?.id
    );

    res.status(201).json({
      success: true,
      message: 'Employee registered successfully in company database',
      data: { employee: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function listEmployees(req, res, next) {
  try {
    const result = await employeeService.listEmployees(req.tenantDb, req.query);
    res.status(200).json({
      success: true,
      data: { items: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function getEmployee(req, res, next) {
  try {
    const result = await employeeService.getEmployeeById(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      data: { employee: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteEmployee(req, res, next) {
  try {
    const result = await employeeService.deleteEmployee(req.tenantDb, req.params.id, req.tenantUser?.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
