// Repository: the only place that queries the harvests table.
const prisma = require('../db');

const listByPlanting = (plantingId) =>
    prisma.harvest.findMany({
        where: { plantingId },
        orderBy: [{ harvestedOn: 'desc' }, { createdAt: 'desc' }],
    });

// Finds the harvest only if its farm belongs to this user.
const findOwned = (id, ownerId) =>
    prisma.harvest.findFirst({ where: { id, planting: { plot: { farm: { ownerId } } } } });

const create = (data) => prisma.harvest.create({ data });

const update = (id, data) => prisma.harvest.update({ where: { id }, data });

const remove = (id) => prisma.harvest.delete({ where: { id } });

module.exports = { listByPlanting, findOwned, create, update, remove };
