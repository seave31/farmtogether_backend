// Repository: the only place that queries the production_logs table.
const prisma = require('../db');

const listByAnimal = (animalId) =>
    prisma.productionLog.findMany({
        where: { animalId },
        orderBy: [{ loggedOn: 'desc' }, { createdAt: 'desc' }],
    });

// Finds the log only if its farm belongs to this user.
const findOwned = (id, ownerId) =>
    prisma.productionLog.findFirst({ where: { id, animal: { farm: { ownerId } } } });

const create = (data) => prisma.productionLog.create({ data });

const update = (id, data) => prisma.productionLog.update({ where: { id }, data });

const remove = (id) => prisma.productionLog.delete({ where: { id } });

module.exports = { listByAnimal, findOwned, create, update, remove };
