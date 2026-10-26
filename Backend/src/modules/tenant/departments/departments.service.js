import { ConflictError, NotFoundError } from '../../../errors/index.js';

export async function createDepartment(tenantDb, { name, code, description }) {
  const existing = await tenantDb.department.findFirst({
    where: {
      OR: [
        { name: { equals: name, mode: 'insensitive' } },
        ...(code ? [{ code: { equals: code, mode: 'insensitive' } }] : [])
      ]
    }
  });

  if (existing) {
    throw new ConflictError(`Department with this name or code already exists`);
  }

  return tenantDb.department.create({
    data: { name, code, description }
  });
}

export async function listDepartments(tenantDb) {
  return tenantDb.department.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { users: true, projects: true }
      }
    }
  });
}

export async function getDepartmentById(tenantDb, id) {
  const dept = await tenantDb.department.findUnique({
    where: { id },
    include: {
      users: {
        select: { id: true, firstName: true, lastName: true, role: true, email: true }
      },
      projects: {
        select: { id: true, name: true, status: true, budget: true }
      }
    }
  });

  if (!dept) {
    throw new NotFoundError('Department not found');
  }

  return dept;
}

export async function deleteDepartment(tenantDb, id) {
  const dept = await tenantDb.department.findUnique({ where: { id } });
  if (!dept) throw new NotFoundError('Department not found');

  await tenantDb.department.delete({ where: { id } });
  return { success: true, message: `Department '${dept.name}' deleted` };
}
