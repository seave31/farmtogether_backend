// Repository: the only place that queries the animals table.
const prisma = require('../db');

const listByFarm = (farmId, { species, status }) =>
    prisma.animal.findMany({
        where: { farmId, ...(species && { species }), ...(status && { status }) },
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });

// Finds the animal only if its farm belongs to this user.
const findOwned = (id, ownerId) => prisma.animal.findFirst({ where: { id, farm: { ownerId } } });

const create = (data) => prisma.animal.create({ data });

const update = (id, data) => prisma.animal.update({ where: { id }, data });

const remove = (id) => prisma.animal.delete({ where: { id } });

module.exports = { listByFarm, findOwned, create, update, remove };
