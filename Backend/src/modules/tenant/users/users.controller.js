import * as userService from './users.service.js';

export async function createUser(req, res, next) {
  try {
    const result = await userService.createUser(
      req.tenantDb,
      req.company,
      req.body,
      req.tenantUser.id
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: { user: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(req, res, next) {
  try {
    const result = await userService.listUsers(req.tenantDb, req.query);
    res.status(200).json({
      success: true,
      data: result
    });
  } catch (err) {
    next(err);
  }
}

export async function getUser(req, res, next) {
  try {
    const result = await userService.getUserById(req.tenantDb, req.params.id);
    res.status(200).json({
      success: true,
      data: { user: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const result = await userService.updateUser(
      req.tenantDb,
      req.params.id,
      req.body,
      req.tenantUser.id
    );

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: { user: result }
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const result = await userService.deleteUser(
      req.tenantDb,
      req.params.id,
      req.tenantUser.id
    );

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
