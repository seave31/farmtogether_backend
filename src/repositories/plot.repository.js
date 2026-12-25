// Repository: the only place that queries the plots table.
const prisma = require('../db');

const listByFarm = (farmId) =>
    prisma.plot.findMany({ where: { farmId }, orderBy: { createdAt: 'asc' } });

// Finds the plot only if its farm belongs to this user.
const findOwned = (id, ownerId) =>
    prisma.plot.findFirst({ where: { id, farm: { ownerId } } });

const create = (data) => prisma.plot.create({ data });

const update = (id, data) => prisma.plot.update({ where: { id }, data });

const remove = (id) => prisma.plot.delete({ where: { id } });

module.exports = { listByFarm, findOwned, create, update, remove };
