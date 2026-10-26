import { NotFoundError, BadRequestError } from '../../../errors/index.js';

export async function createSupplier(tenantDb, data) {
  if (!data.supplierFirmName?.trim()) throw new BadRequestError('Supplier firm name is required');
  if (!data.name?.trim()) throw new BadRequestError('Contact name is required');
  if (!data.email?.trim()) throw new BadRequestError('Email is required');
  if (!data.mobileNumber?.trim()) throw new BadRequestError('Mobile number is required');
  if (!data.address?.trim()) throw new BadRequestError('Address is required');
  if (!data.city?.trim()) throw new BadRequestError('City is required');
  if (!data.gstNumber?.trim()) throw new BadRequestError('GST number is required');

  return tenantDb.supplier.create({
    data: {
      supplierFirmName: data.supplierFirmName.trim(),
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      mobileNumber: data.mobileNumber.trim(),
      address: data.address.trim(),
      city: data.city.trim(),
      gstNumber: data.gstNumber.trim().toUpperCase(),
      status: data.status || 'Active'
    }
  });
}

export async function listSuppliers(tenantDb, { search, status } = {}) {
  const where = {};
  if (status && status !== 'all') where.status = status;

  if (search?.trim()) {
    const q = search.trim();
    where.OR = [
      { supplierFirmName: { contains: q, mode: 'insensitive' } },
      { name: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
      { mobileNumber: { contains: q, mode: 'insensitive' } },
      { city: { contains: q, mode: 'insensitive' } },
      { gstNumber: { contains: q, mode: 'insensitive' } }
    ];
  }

  return tenantDb.supplier.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });
}

export async function getSupplierById(tenantDb, id) {
  const item = await tenantDb.supplier.findUnique({ where: { id } });
  if (!item) throw new NotFoundError('Supplier not found in company database');
  return item;
}

export async function updateSupplier(tenantDb, id, data) {
  await getSupplierById(tenantDb, id);

  return tenantDb.supplier.update({
    where: { id },
    data: {
      supplierFirmName: data.supplierFirmName?.trim(),
      name: data.name?.trim(),
      email: data.email?.trim().toLowerCase(),
      mobileNumber: data.mobileNumber?.trim(),
      address: data.address?.trim(),
      city: data.city?.trim(),
      gstNumber: data.gstNumber?.trim().toUpperCase(),
      status: data.status
    }
  });
}

export async function deleteSupplier(tenantDb, id) {
  await getSupplierById(tenantDb, id);
  await tenantDb.supplier.delete({ where: { id } });
  return { success: true };
}
