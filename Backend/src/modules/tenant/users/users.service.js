import bcrypt from 'bcryptjs';
import { ConflictError, NotFoundError, BadRequestError } from '../../../errors/index.js';

export async function createUser(tenantDb, company, data, actorUserId) {
  const email = data.email.toLowerCase().trim();

  // Check company user limit
  const currentCount = await tenantDb.user.count();
  if (currentCount >= company.maxUsers) {
    throw new BadRequestError(
      `Company has reached maximum user limit of ${company.maxUsers} allowed on the ${company.plan} plan.`
    );
  }

  // Check if email already exists in tenant DB
  const existing = await tenantDb.user.findUnique({
    where: { email }
  });

  if (existing) {
    throw new ConflictError(`User with email '${email}' already exists in this company`);
  }

  // Verify department if provided
  if (data.departmentId) {
    const dept = await tenantDb.department.findUnique({
      where: { id: data.departmentId }
    });
    if (!dept) {
      throw new NotFoundError(`Department not found`);
    }
  }

  const passwordHash = await bcrypt.hash(data.password, 12);

  const user = await tenantDb.user.create({
    data: {
      email,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role,
      departmentId: data.departmentId,
      phoneNumber: data.phoneNumber
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      departmentId: true,
      phoneNumber: true,
      createdAt: true
    }
  });

  // Audit log
  await tenantDb.tenantAuditLog.create({
    data: {
      userId: actorUserId,
      action: 'USER_CREATED',
      resource: 'USER',
      recordId: user.id,
      metadata: { email: user.email, role: user.role }
    }
  });

  return user;
}

export async function listUsers(tenantDb, { page = 1, limit = 20, search, role, status, departmentId }) {
  const skip = (page - 1) * limit;
  const where = {};

  if (role) where.role = role;
  if (status) where.status = status;
  if (departmentId) where.departmentId = departmentId;

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } }
    ];
  }

  const [total, items] = await Promise.all([
    tenantDb.user.count({ where }),
    tenantDb.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        phoneNumber: true,
        lastLoginAt: true,
        createdAt: true,
        department: {
          select: { id: true, name: true, code: true }
        }
      }
    })
  ]);

  return {
    items,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function getUserById(tenantDb, id) {
  const user = await tenantDb.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      phoneNumber: true,
      lastLoginAt: true,
      createdAt: true,
      department: {
        select: { id: true, name: true, code: true }
      },
      ledProjects: {
        select: { id: true, name: true, status: true }
      }
    }
  });

  if (!user) {
    throw new NotFoundError(`User not found`);
  }

  return user;
}

export async function updateUser(tenantDb, id, data, actorUserId) {
  const user = await tenantDb.user.findUnique({ where: { id } });
  if (!user) {
    throw new NotFoundError(`User not found`);
  }

  if (data.departmentId) {
    const dept = await tenantDb.department.findUnique({
      where: { id: data.departmentId }
    });
    if (!dept) {
      throw new NotFoundError(`Department not found`);
    }
  }

  const updated = await tenantDb.user.update({
    where: { id },
    data: {
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role,
      status: data.status,
      departmentId: data.departmentId !== undefined ? data.departmentId : undefined,
      phoneNumber: data.phoneNumber !== undefined ? data.phoneNumber : undefined
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      departmentId: true,
      phoneNumber: true,
      updatedAt: true
    }
  });

  await tenantDb.tenantAuditLog.create({
    data: {
      userId: actorUserId,
      action: 'USER_UPDATED',
      resource: 'USER',
      recordId: id,
      metadata: data
    }
  });

  return updated;
}

export async function deleteUser(tenantDb, id, actorUserId) {
  if (id === actorUserId) {
    throw new BadRequestError('Cannot delete your own user account');
  }

  const user = await tenantDb.user.findUnique({ where: { id } });
  if (!user) {
    throw new NotFoundError(`User not found`);
  }

  await tenantDb.user.delete({ where: { id } });

  await tenantDb.tenantAuditLog.create({
    data: {
      userId: actorUserId,
      action: 'USER_DELETED',
      resource: 'USER',
      recordId: id,
      metadata: { email: user.email }
    }
  });

  return { success: true, message: `User '${user.email}' deleted successfully` };
}
