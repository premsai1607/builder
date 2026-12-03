import { NotFoundError } from '../../../errors/index.js';

export async function createProject(tenantDb, data) {
  if (data.customerId) {
    const customer = await tenantDb.customer.findUnique({ where: { id: data.customerId } });
    if (!customer) throw new NotFoundError('Selected customer not found in this company database');
  }

  if (data.departmentId) {
    const dept = await tenantDb.department.findUnique({ where: { id: data.departmentId } });
    if (!dept) throw new NotFoundError('Department not found');
  }

  if (data.leadId) {
    const lead = await tenantDb.user.findUnique({ where: { id: data.leadId } });
    if (!lead) throw new NotFoundError('Lead user not found');
  }

  return tenantDb.project.create({
    data: {
      projectType: data.projectType || 'Client Project',
      name: data.name.trim(),
      code: data.code?.trim() || null,
      about: data.about?.trim() || null,
      description: data.about?.trim() || data.description?.trim() || null,
      status: data.status || 'Planning',
      budget: data.budget !== undefined && data.budget !== null && data.budget !== '' ? data.budget : null,
      pricePerSqFt:
        data.pricePerSqFt !== undefined && data.pricePerSqFt !== null && data.pricePerSqFt !== ''
          ? data.pricePerSqFt
          : null,
      startDate: data.startDate ? new Date(data.startDate) : null,
      endDate: data.endDate ? new Date(data.endDate) : null,
      address: data.address?.trim() || null,
      amenities: data.amenities?.trim() || null,
      customerId: data.projectType === 'Internal Project' ? null : data.customerId || null,
      departmentId: data.departmentId || null,
      leadId: data.leadId || null
    },
    include: {
      customer: { select: { id: true, name: true, phone: true, email: true } },
      department: { select: { id: true, name: true } },
      lead: { select: { id: true, firstName: true, lastName: true, email: true } }
    }
  });
}

export async function listProjects(tenantDb, { status, projectType, customerId } = {}) {
  const where = {};
  if (status) where.status = status;
  if (projectType) where.projectType = projectType;
  if (customerId) where.customerId = customerId;

  return tenantDb.project.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      customer: { select: { id: true, name: true, phone: true, email: true } },
      department: { select: { id: true, name: true } },
      lead: { select: { id: true, firstName: true, lastName: true, email: true } }
    }
  });
}

export async function getProjectById(tenantDb, id) {
  const project = await tenantDb.project.findUnique({
    where: { id },
    include: {
      customer: true,
      department: true,
      lead: { select: { id: true, firstName: true, lastName: true, email: true } }
    }
  });

  if (!project) throw new NotFoundError('Project not found');
  return project;
}

export async function updateProject(tenantDb, id, data) {
  const project = await tenantDb.project.findUnique({ where: { id } });
  if (!project) throw new NotFoundError('Project not found');

  return tenantDb.project.update({
    where: { id },
    data: {
      projectType: data.projectType,
      name: data.name ? data.name.trim() : undefined,
      about: data.about !== undefined ? data.about : undefined,
      description: data.about !== undefined ? data.about : data.description,
      status: data.status,
      budget: data.budget !== undefined ? data.budget : undefined,
      pricePerSqFt: data.pricePerSqFt !== undefined ? data.pricePerSqFt : undefined,
      startDate: data.startDate !== undefined ? (data.startDate ? new Date(data.startDate) : null) : undefined,
      endDate: data.endDate !== undefined ? (data.endDate ? new Date(data.endDate) : null) : undefined,
      address: data.address !== undefined ? data.address : undefined,
      amenities: data.amenities !== undefined ? data.amenities : undefined,
      customerId: data.customerId !== undefined ? data.customerId : undefined,
      departmentId: data.departmentId !== undefined ? data.departmentId : undefined,
      leadId: data.leadId !== undefined ? data.leadId : undefined
    },
    include: {
      customer: { select: { id: true, name: true } },
      department: { select: { id: true, name: true } },
      lead: { select: { id: true, firstName: true, lastName: true } }
    }
  });
}

export async function deleteProject(tenantDb, id) {
  const project = await tenantDb.project.findUnique({ where: { id } });
  if (!project) throw new NotFoundError('Project not found');

  await tenantDb.project.delete({ where: { id } });
  return { success: true, message: `Project '${project.name}' deleted` };
}
