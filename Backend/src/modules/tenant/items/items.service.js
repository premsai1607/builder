import { NotFoundError, BadRequestError } from '../../../errors/index.js';

export async function createItem(tenantDb, data) {
  if (!data.name?.trim()) throw new BadRequestError('Item name is required');
  if (!data.stockUnit?.trim()) throw new BadRequestError('Stock unit is required');

  const reorder = data.reorderLevel !== undefined && data.reorderLevel !== null && data.reorderLevel !== ''
    ? parseInt(data.reorderLevel, 10) || 0
    : 0;

  return tenantDb.item.create({
    data: {
      name: data.name.trim(),
      stockUnit: data.stockUnit.trim(),
      reorderLevel: reorder,
      description: data.description?.trim() || null
    }
  });
}

export async function listItems(tenantDb, { search, stockUnit } = {}) {
  const where = {};
  if (stockUnit && stockUnit !== 'all') where.stockUnit = stockUnit;

  if (search?.trim()) {
    const q = search.trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { stockUnit: { contains: q, mode: 'insensitive' } }
    ];
  }

  return tenantDb.item.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  });
}

export async function getItemById(tenantDb, id) {
  const item = await tenantDb.item.findUnique({ where: { id } });
  if (!item) throw new NotFoundError('Item not found in company database');
  return item;
}

export async function updateItem(tenantDb, id, data) {
  await getItemById(tenantDb, id);

  const reorder = data.reorderLevel !== undefined && data.reorderLevel !== null && data.reorderLevel !== ''
    ? parseInt(data.reorderLevel, 10) || 0
    : undefined;

  return tenantDb.item.update({
    where: { id },
    data: {
      name: data.name?.trim(),
      stockUnit: data.stockUnit?.trim(),
      reorderLevel: reorder,
      description: data.description?.trim() || null
    }
  });
}

export async function deleteItem(tenantDb, id) {
  await getItemById(tenantDb, id);
  await tenantDb.item.delete({ where: { id } });
  return { success: true };
}
