import * as supplierService from './suppliers.service.js';

export async function createSupplier(req, res, next) {
  try {
    const result = await supplierService.createSupplier(req.tenantDb, req.body);
    res.status(201).json({
      success: true,
      message: 'Supplier created successfully in company database',
      data: { supplier: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function listSuppliers(req, res, next) {
  try {
    const result = await supplierService.listSuppliers(req.tenantDb, req.query);
    res.status(200).json({
      success: true,
      data: { items: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function getSupplier(req, res, next) {
  try {
    const result = await supplierService.getSupplierById(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      data: { supplier: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function updateSupplier(req, res, next) {
  try {
    const result = await supplierService.updateSupplier(req.tenantDb, req.params.id, req.body);
    res.status(200).json({
      success: true,
      data: { supplier: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteSupplier(req, res, next) {
  try {
    await supplierService.deleteSupplier(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      message: 'Supplier deleted successfully'
    });
  } catch (err) {
    next(err);
  }
}
