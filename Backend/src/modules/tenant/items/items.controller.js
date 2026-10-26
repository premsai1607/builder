import * as itemService from './items.service.js';

export async function createItem(req, res, next) {
  try {
    const result = await itemService.createItem(req.tenantDb, req.body);
    res.status(201).json({
      success: true,
      message: 'Item created successfully in company database',
      data: { item: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function listItems(req, res, next) {
  try {
    const result = await itemService.listItems(req.tenantDb, req.query);
    res.status(200).json({
      success: true,
      data: { items: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function getItem(req, res, next) {
  try {
    const result = await itemService.getItemById(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      data: { item: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function updateItem(req, res, next) {
  try {
    const result = await itemService.updateItem(req.tenantDb, req.params.id, req.body);
    res.status(200).json({
      success: true,
      data: { item: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteItem(req, res, next) {
  try {
    await itemService.deleteItem(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      message: 'Item deleted successfully'
    });
  } catch (err) {
    next(err);
  }
}
