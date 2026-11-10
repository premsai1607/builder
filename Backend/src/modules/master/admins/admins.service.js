import bcrypt from 'bcryptjs';
import { prisma } from '../../../database/masterClient.js';
import { ConflictError, NotFoundError, BadRequestError } from '../../../errors/index.js';

export async function createAdmin({ name, email, password, role = 'SUPER_ADMIN', isActive = true }, actorAdminId) {
  const normalizedEmail = email.toLowerCase().trim();

  // Check email uniqueness
  const existing = await prisma.superAdmin.findUnique({
    where: { email: normalizedEmail }
  });

  if (existing) {
    throw new ConflictError(`Super Admin with email '${normalizedEmail}' already exists`);
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.superAdmin.create({
    data: {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role,
      isActive
    }
  });

  // Audit log
  await prisma.auditLog.create({
    data: {
      action: 'SUPER_ADMIN_CREATED',
      adminId: actorAdminId || null,
      details: {
        createdAdminId: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role
      }
    }
  });

  return sanitizeAdmin(admin);
}

export async function listAdmins({ page = 1, limit = 20, search, role, isActive }) {
  const skip = (page - 1) * limit;
  const where = {};

  if (role) {
    where.role = role;
  }

  if (isActive !== undefined) {
    where.isActive = isActive;
  }

  if (search?.trim()) {
    const q = search.trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } }
    ];
  }

  const [total, items] = await Promise.all([
    prisma.superAdmin.count({ where }),
    prisma.superAdmin.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { auditLogs: true }
        }
      }
    })
  ]);

  return {
    items: items.map(sanitizeAdmin),
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
}

export async function getAdminById(id) {
  const admin = await prisma.superAdmin.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: { auditLogs: true }
      }
    }
  });

  if (!admin) {
    throw new NotFoundError(`Super Admin with ID '${id}' not found`);
  }

  return sanitizeAdmin(admin);
}

export async function updateAdmin(id, data, actorAdminId) {
  const existing = await prisma.superAdmin.findUnique({
    where: { id }
  });

  if (!existing) {
    throw new NotFoundError(`Super Admin with ID '${id}' not found`);
  }

  const updateData = {};

  if (data.name !== undefined) {
    updateData.name = data.name.trim();
  }

  if (data.role !== undefined) {
    updateData.role = data.role;
  }

  if (data.isActive !== undefined) {
    // If deactivating, prevent deactivating the only active super admin
    if (!data.isActive && existing.role === 'SUPER_ADMIN') {
      const activeCount = await prisma.superAdmin.count({
        where: { role: 'SUPER_ADMIN', isActive: true }
      });
      if (activeCount <= 1) {
        throw new BadRequestError('Cannot deactivate the last remaining active Super Admin');
      }
    }
    updateData.isActive = data.isActive;
  }

  if (data.email) {
    const normalizedEmail = data.email.toLowerCase().trim();
    if (normalizedEmail !== existing.email) {
      const emailInUse = await prisma.superAdmin.findUnique({
        where: { email: normalizedEmail }
      });
      if (emailInUse) {
        throw new ConflictError(`Email '${normalizedEmail}' is already registered to another Super Admin`);
      }
      updateData.email = normalizedEmail;
    }
  }

  if (data.password) {
    updateData.passwordHash = await bcrypt.hash(data.password, 12);
  }

  const updated = await prisma.superAdmin.update({
    where: { id },
    data: updateData
  });

  await prisma.auditLog.create({
    data: {
      action: 'SUPER_ADMIN_UPDATED',
      adminId: actorAdminId || null,
      details: {
        targetAdminId: id,
        updatedFields: Object.keys(data).filter((k) => k !== 'password')
      }
    }
  });

  return sanitizeAdmin(updated);
}

export async function deleteAdmin(id, actorAdminId) {
  if (id === actorAdminId) {
    throw new BadRequestError('Cannot delete your own Super Admin account');
  }

  const existing = await prisma.superAdmin.findUnique({
    where: { id }
  });

  if (!existing) {
    throw new NotFoundError(`Super Admin with ID '${id}' not found`);
  }

  // Prevent deleting the only remaining active super admin
  if (existing.role === 'SUPER_ADMIN') {
    const activeCount = await prisma.superAdmin.count({
      where: { role: 'SUPER_ADMIN', isActive: true }
    });
    if (activeCount <= 1) {
      throw new BadRequestError('Cannot delete the last remaining active Super Admin');
    }
  }

  await prisma.superAdmin.delete({
    where: { id }
  });

  await prisma.auditLog.create({
    data: {
      action: 'SUPER_ADMIN_DELETED',
      adminId: actorAdminId || null,
      details: {
        deletedAdminId: id,
        email: existing.email,
        name: existing.name
      }
    }
  });

  return {
    success: true,
    message: `Super Admin '${existing.name}' (${existing.email}) deleted successfully`
  };
}

function sanitizeAdmin(admin) {
  if (!admin) return null;
  // eslint-disable-next-line no-unused-vars
  const { passwordHash, ...safeAdmin } = admin;
  return safeAdmin;
}
