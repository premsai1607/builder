import bcrypt from 'bcryptjs';
import { ConflictError, NotFoundError, BadRequestError } from '../../../errors/index.js';

export async function createEmployee(tenantDb, company, data, actorUserId) {
  const email = data.email.toLowerCase().trim();

  // Check company user/staff limit if applicable
  const currentCount = await tenantDb.employee.count();
  if (company.maxUsers && currentCount >= company.maxUsers) {
    throw new BadRequestError(
      `Company has reached maximum employee capacity (${company.maxUsers}) on the ${company.plan} plan.`
    );
  }

  // Check for duplicate email or employeeId
  const existingEmail = await tenantDb.employee.findUnique({
    where: { email }
  });
  if (existingEmail) {
    throw new ConflictError(`Employee with email '${email}' already exists in this company.`);
  }

  let employeeId = data.employeeId ? data.employeeId.trim() : null;
  if (!employeeId) {
    const nextNum = String(currentCount + 1).padStart(3, '0');
    employeeId = `EMP-${nextNum}`;
  }

  const existingId = await tenantDb.employee.findUnique({
    where: { employeeId }
  });
  if (existingId) {
    employeeId = `EMP-${Date.now().toString().slice(-4)}`;
  }

  const passwordHash = await bcrypt.hash(data.password || 'Staff@123!', 12);

  const employee = await tenantDb.employee.create({
    data: {
      employeeId,
      name: data.name.trim(),
      email,
      passwordHash,
      phone: data.phone.trim(),
      designation: data.designation?.trim() || null,
      department: data.department?.trim() || null,
      joiningDate: data.joiningDate || new Date().toISOString().slice(0, 10),
      experience: data.experience?.trim() || null,
      salary: data.salary ? String(data.salary).trim() : null,
      address: data.address?.trim() || null,
      emergencyContact: data.emergencyContact?.trim() || null,
      qualifications: data.qualifications?.trim() || null,
      bankName: data.bankName?.trim() || null,
      accountNumber: data.accountNumber?.trim() || null,
      ifscCode: data.ifscCode?.trim() || null,
      branchName: data.branchName?.trim() || null,
      panNumber: data.panNumber?.trim() || null,
      aadharNumber: data.aadharNumber?.trim() || null,
      status: data.status || 'Active'
    }
  });

  // Log in tenant audit log
  await tenantDb.tenantAuditLog.create({
    data: {
      userId: actorUserId,
      action: 'EMPLOYEE_CREATED',
      resource: 'EMPLOYEE',
      recordId: employee.id,
      metadata: { employeeId: employee.employeeId, email: employee.email, name: employee.name }
    }
  });

  // Return without password hash
  const { passwordHash: _, ...safeEmployee } = employee;
  return safeEmployee;
}

export async function listEmployees(tenantDb, { search, department, status }) {
  const where = {};
  if (status) where.status = status;
  if (department) where.department = department;

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { employeeId: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } }
    ];
  }

  const items = await tenantDb.employee.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });

  return items.map(({ passwordHash: _, ...safe }) => safe);
}

export async function getEmployeeById(tenantDb, id) {
  const employee = await tenantDb.employee.findUnique({
    where: { id }
  });
  if (!employee) throw new NotFoundError('Employee not found');
  const { passwordHash: _, ...safe } = employee;
  return safe;
}

export async function deleteEmployee(tenantDb, id, actorUserId) {
  const employee = await tenantDb.employee.findUnique({ where: { id } });
  if (!employee) throw new NotFoundError('Employee not found');

  await tenantDb.employee.delete({ where: { id } });

  await tenantDb.tenantAuditLog.create({
    data: {
      userId: actorUserId,
      action: 'EMPLOYEE_DELETED',
      resource: 'EMPLOYEE',
      recordId: id,
      metadata: { employeeId: employee.employeeId, email: employee.email }
    }
  });

  return { success: true, message: `Employee '${employee.name}' (${employee.employeeId}) deleted.` };
}
