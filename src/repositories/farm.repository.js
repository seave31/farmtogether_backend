// Repository: the only place that queries the farms table.
const prisma = require('../db');

const withCounts = { _count: { select: { plots: true, animals: true } } };

const listByOwner = (ownerId) =>
    prisma.farm.findMany({ where: { ownerId }, orderBy: { createdAt: 'asc' }, include: withCounts });

// Finds the farm only if this user owns it.
const findOwned = (id, ownerId) =>
    prisma.farm.findFirst({ where: { id, ownerId }, include: withCounts });

const create = (data) => prisma.farm.create({ data, include: withCounts });

const update = (id, data) => prisma.farm.update({ where: { id }, data, include: withCounts });

// Plots, plantings, animals and transactions go with it (ON DELETE CASCADE).
const remove = (id) => prisma.farm.delete({ where: { id } });

module.exports = { listByOwner, findOwned, create, update, remove };
