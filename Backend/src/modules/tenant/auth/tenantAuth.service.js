import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../../config/env.js';
import { UnauthorizedError, BadRequestError } from '../../../errors/index.js';

export async function loginTenantUser(tenantDb, companySlug, { email, password, ipAddress }) {
  const user = await tenantDb.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    include: {
      department: {
        select: { id: true, name: true, code: true }
      }
    }
  });

  if (!user) {
    throw new UnauthorizedError('Invalid email or password');
  }

  if (user.status !== 'ACTIVE') {
    throw new UnauthorizedError(`Account is ${user.status.toLowerCase()}`);
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  // Update lastLoginAt
  await tenantDb.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() }
  });

  // Write tenant audit log
  await tenantDb.tenantAuditLog.create({
    data: {
      userId: user.id,
      action: 'USER_LOGIN',
      resource: 'AUTH',
      recordId: user.id,
      ipAddress,
      metadata: { email: user.email }
    }
  });

  // Generate tenant JWT containing companySlug for cross-tenant verification
  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role,
      companySlug,
      type: 'tenant'
    },
    env.TENANT_JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      status: user.status,
      department: user.department,
      phoneNumber: user.phoneNumber,
      avatarUrl: user.avatarUrl
    }
  };
}

export async function changeTenantUserPassword(tenantDb, userId, { currentPassword, newPassword }) {
  const user = await tenantDb.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new UnauthorizedError('User not found');
  }

  const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isValid) {
    throw new BadRequestError('Current password is incorrect');
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await tenantDb.user.update({
    where: { id: userId },
    data: { passwordHash }
  });

  return { success: true, message: 'Password updated successfully' };
}
