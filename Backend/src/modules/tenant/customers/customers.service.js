import { NotFoundError } from '../../../errors/index.js';

export async function createCustomer(tenantDb, data, actorUserId) {
  const customer = await tenantDb.customer.create({
    data: {
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      address: data.address.trim(),
      city: data.city.trim(),
      referredBy: data.referredBy.trim(),
      referredPhone: data.referredPhone.trim(),
      additionalNotes: data.additionalNotes?.trim() || ''
    }
  });

  await tenantDb.tenantAuditLog.create({
    data: {
      userId: actorUserId,
      action: 'CUSTOMER_CREATED',
      resource: 'CUSTOMER',
      recordId: customer.id,
      metadata: { name: customer.name, email: customer.email, phone: customer.phone }
    }
  });

  return customer;
}

export async function listCustomers(tenantDb, { search } = {}) {
  const where = {};
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
      { city: { contains: search, mode: 'insensitive' } }
    ];
  }

  return tenantDb.customer.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { projects: true }
      }
    }
  });
}

export async function getCustomerById(tenantDb, id) {
  const customer = await tenantDb.customer.findUnique({
    where: { id },
    include: {
      projects: true
    }
  });

  if (!customer) throw new NotFoundError('Customer not found');
  return customer;
}

export async function deleteCustomer(tenantDb, id, actorUserId) {
  const customer = await tenantDb.customer.findUnique({ where: { id } });
  if (!customer) throw new NotFoundError('Customer not found');

  await tenantDb.customer.delete({ where: { id } });

  await tenantDb.tenantAuditLog.create({
    data: {
      userId: actorUserId,
      action: 'CUSTOMER_DELETED',
      resource: 'CUSTOMER',
      recordId: id,
      metadata: { name: customer.name, email: customer.email }
    }
  });

  return { success: true, message: `Customer '${customer.name}' deleted.` };
}
