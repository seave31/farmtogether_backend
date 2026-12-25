// Repository: the only place that queries the crop_activities table.
const prisma = require('../db');

const listByPlanting = (plantingId) =>
    prisma.cropActivity.findMany({
        where: { plantingId },
        orderBy: [{ doneOn: 'desc' }, { createdAt: 'desc' }],
    });

// Finds the activity only if its farm belongs to this user.
const findOwned = (id, ownerId) =>
    prisma.cropActivity.findFirst({ where: { id, planting: { plot: { farm: { ownerId } } } } });

const create = (data) => prisma.cropActivity.create({ data });

const update = (id, data) => prisma.cropActivity.update({ where: { id }, data });

const remove = (id) => prisma.cropActivity.delete({ where: { id } });

module.exports = { listByPlanting, findOwned, create, update, remove };
