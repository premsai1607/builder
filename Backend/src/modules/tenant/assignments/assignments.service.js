import { NotFoundError, BadRequestError } from '../../../errors/index.js';

export async function createAssignment(tenantDb, data) {
  if (!data.employeeId) throw new BadRequestError('Employee is required for assignment');
  if (!data.projectId) throw new BadRequestError('Project is required for assignment');

  const employee = await tenantDb.employee.findUnique({ where: { id: data.employeeId } });
  if (!employee) throw new NotFoundError('Employee not found in company database');

  const project = await tenantDb.project.findUnique({ where: { id: data.projectId } });
  if (!project) throw new NotFoundError('Project not found in company database');

  return tenantDb.projectAssignment.create({
    data: {
      employeeId: data.employeeId,
      projectId: data.projectId,
      effectiveDate: data.effectiveDate ? new Date(data.effectiveDate) : new Date(),
      status: data.status || 'Active'
    },
    include: {
      employee: {
        select: {
          id: true,
          employeeId: true,
          name: true,
          email: true,
          phone: true,
          department: true,
          designation: true
        }
      },
      project: {
        select: {
          id: true,
          name: true,
          projectType: true,
          status: true
        }
      }
    }
  });
}

export async function listAssignments(tenantDb, { projectId, employeeId, status } = {}) {
  const where = {};
  if (projectId && projectId !== 'all') where.projectId = projectId;
  if (employeeId && employeeId !== 'all') where.employeeId = employeeId;
  if (status && status !== 'all') where.status = status;

  return tenantDb.projectAssignment.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      employee: {
        select: {
          id: true,
          employeeId: true,
          name: true,
          email: true,
          phone: true,
          department: true,
          designation: true
        }
      },
      project: {
        select: {
          id: true,
          name: true,
          projectType: true,
          status: true
        }
      }
    }
  });
}

export async function getAssignmentById(tenantDb, id) {
  const item = await tenantDb.projectAssignment.findUnique({
    where: { id },
    include: {
      employee: true,
      project: true
    }
  });
  if (!item) throw new NotFoundError('Assignment not found');
  return item;
}

export async function updateAssignment(tenantDb, id, data) {
  await getAssignmentById(tenantDb, id);

  return tenantDb.projectAssignment.update({
    where: { id },
    data: {
      status: data.status,
      effectiveDate: data.effectiveDate ? new Date(data.effectiveDate) : undefined
    },
    include: {
      employee: true,
      project: true
    }
  });
}

export async function deleteAssignment(tenantDb, id) {
  await getAssignmentById(tenantDb, id);
  await tenantDb.projectAssignment.delete({ where: { id } });
  return { success: true };
}
