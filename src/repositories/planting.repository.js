// Repository: the only place that queries the plantings table.
const prisma = require('../db');

const withCropAndPlot = {
    crop: true,
    plot: { select: { id: true, name: true, farmId: true } },
};

function listByFarm(farmId, { plotId, status }) {
    return prisma.planting.findMany({
        where: { plot: { farmId }, ...(plotId && { plotId }), ...(status && { status }) },
        orderBy: [{ plantedOn: 'desc' }, { id: 'asc' }],
        include: withCropAndPlot,
    });
}

// Finds the planting only if its farm belongs to this user.
const findOwned = (id, ownerId) =>
    prisma.planting.findFirst({
        where: { id, plot: { farm: { ownerId } } },
        include: withCropAndPlot,
    });

// Same, with its activities and harvests.
const findOwnedDetail = (id, ownerId) =>
    prisma.planting.findFirst({
        where: { id, plot: { farm: { ownerId } } },
        include: {
            ...withCropAndPlot,
            activities: { orderBy: [{ doneOn: 'desc' }, { createdAt: 'desc' }] },
            harvests: { orderBy: [{ harvestedOn: 'desc' }, { createdAt: 'desc' }] },
        },
    });

const create = (data) => prisma.planting.create({ data, include: withCropAndPlot });

const update = (id, data) => prisma.planting.update({ where: { id }, data, include: withCropAndPlot });

const remove = (id) => prisma.planting.delete({ where: { id } });

module.exports = { listByFarm, findOwned, findOwnedDetail, create, update, remove };
