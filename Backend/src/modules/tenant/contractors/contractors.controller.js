import * as contractorService from './contractors.service.js';

export async function createContractor(req, res, next) {
  try {
    const result = await contractorService.createContractor(req.tenantDb, req.body);
    res.status(201).json({
      success: true,
      message: 'Contractor created successfully in company database',
      data: { contractor: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function listContractors(req, res, next) {
  try {
    const result = await contractorService.listContractors(req.tenantDb, req.query);
    res.status(200).json({
      success: true,
      data: { items: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function getContractor(req, res, next) {
  try {
    const result = await contractorService.getContractorById(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      data: { contractor: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function updateContractor(req, res, next) {
  try {
    const result = await contractorService.updateContractor(req.tenantDb, req.params.id, req.body);
    res.status(200).json({
      success: true,
      data: { contractor: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteContractor(req, res, next) {
  try {
    await contractorService.deleteContractor(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      message: 'Contractor deleted successfully'
    });
  } catch (err) {
    next(err);
  }
}
