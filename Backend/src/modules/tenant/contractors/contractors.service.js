import { NotFoundError, BadRequestError } from '../../../errors/index.js';

export async function createContractor(tenantDb, data) {
  if (!data.name?.trim()) throw new BadRequestError('Contractor name is required');
  if (!data.phone?.trim()) throw new BadRequestError('Phone number is required');
  if (!data.email?.trim()) throw new BadRequestError('Email is required');
  if (!data.panNumber?.trim()) throw new BadRequestError('PAN number is required');
  if (!data.address?.trim()) throw new BadRequestError('Address is required');

  return tenantDb.contractor.create({
    data: {
      name: data.name.trim(),
      phone: data.phone.trim(),
      email: data.email.trim().toLowerCase(),
      panNumber: data.panNumber.trim().toUpperCase(),
      address: data.address.trim(),
      description: data.description?.trim() || null,
      status: data.status || 'Active'
    }
  });
}

export async function listContractors(tenantDb, { search, status } = {}) {
  const where = {};
  if (status && status !== 'all') where.status = status;

  if (search?.trim()) {
    const q = search.trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { phone: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { panNumber: { contains: q, mode: 'insensitive' } },
      { address: { contains: q, mode: 'insensitive' } }
    ];
  }

  return tenantDb.contractor.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });
}

export async function getContractorById(tenantDb, id) {
  const item = await tenantDb.contractor.findUnique({ where: { id } });
  if (!item) throw new NotFoundError('Contractor not found in company database');
  return item;
}

export async function updateContractor(tenantDb, id, data) {
  await getContractorById(tenantDb, id);

  return tenantDb.contractor.update({
    where: { id },
    data: {
      name: data.name?.trim(),
      phone: data.phone?.trim(),
      email: data.email?.trim().toLowerCase(),
      panNumber: data.panNumber?.trim().toUpperCase(),
      address: data.address?.trim(),
      description: data.description?.trim() || null,
      status: data.status
    }
  });
}

export async function deleteContractor(tenantDb, id) {
  await getContractorById(tenantDb, id);
  await tenantDb.contractor.delete({ where: { id } });
  return { success: true };
}
