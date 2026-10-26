import * as customerService from './customers.service.js';

export async function createCustomer(req, res, next) {
  try {
    const result = await customerService.createCustomer(
      req.tenantDb,
      req.body,
      req.tenantUser?.id
    );

    res.status(201).json({
      success: true,
      message: 'Customer registered successfully in company database',
      data: { customer: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function listCustomers(req, res, next) {
  try {
    const result = await customerService.listCustomers(req.tenantDb, req.query);
    res.status(200).json({
      success: true,
      data: { items: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function getCustomer(req, res, next) {
  try {
    const result = await customerService.getCustomerById(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      data: { customer: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteCustomer(req, res, next) {
  try {
    const result = await customerService.deleteCustomer(req.tenantDb, req.params.id, req.tenantUser?.id);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
