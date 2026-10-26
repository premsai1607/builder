import * as authService from './masterAuth.service.js';

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];

    const result = await authService.loginSuperAdmin({
      email,
      password,
      ipAddress,
      userAgent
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
        admin: req.superAdmin
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const result = await authService.changeSuperAdminPassword(req.superAdmin.id, req.body);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
