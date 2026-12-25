// Repository: the only place that queries the health_records table.
const prisma = require('../db');

const listByAnimal = (animalId) =>
    prisma.healthRecord.findMany({
        where: { animalId },
        orderBy: [{ doneOn: 'desc' }, { createdAt: 'desc' }],
    });

// Upcoming vaccines and checkups on a farm, soonest first.
const listDueByFarm = (farmId, until) =>
    prisma.healthRecord.findMany({
        where: { nextDue: { not: null, lte: until }, animal: { farmId, status: 'active' } },
        orderBy: { nextDue: 'asc' },
        include: { animal: { select: { id: true, species: true, tag: true } } },
    });

// Finds the record only if its farm belongs to this user.
const findOwned = (id, ownerId) =>
    prisma.healthRecord.findFirst({ where: { id, animal: { farm: { ownerId } } } });

const create = (data) => prisma.healthRecord.create({ data });

const update = (id, data) => prisma.healthRecord.update({ where: { id }, data });

const remove = (id) => prisma.healthRecord.delete({ where: { id } });

module.exports = { listByAnimal, listDueByFarm, findOwned, create, update, remove };
