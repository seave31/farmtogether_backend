// Service: farms and plots. Farms are private: every call checks the owner.
const { notFound } = require('../errors');
const farmRepository = require('../repositories/farm.repository');
const plotRepository = require('../repositories/plot.repository');

// Used by the other services too, before they touch anything under a farm.
async function requireFarm(userId, farmId) {
    const farm = await farmRepository.findOwned(farmId, userId);
    if (!farm) throw notFound('Farm');
    return farm;
}

async function requirePlot(userId, plotId) {
    const plot = await plotRepository.findOwned(plotId, userId);
    if (!plot) throw notFound('Plot');
    return plot;
}

const listFarms = (userId) => farmRepository.listByOwner(userId);

const createFarm = (userId, data) => farmRepository.create({ ...data, ownerId: userId });

async function updateFarm(userId, farmId, changes) {
    await requireFarm(userId, farmId);
    return farmRepository.update(farmId, changes);
}

async function deleteFarm(userId, farmId) {
    await requireFarm(userId, farmId);
    await farmRepository.remove(farmId);
}

async function listPlots(userId, farmId) {
    await requireFarm(userId, farmId);
    return plotRepository.listByFarm(farmId);
}

async function createPlot(userId, farmId, data) {
    await requireFarm(userId, farmId);
    return plotRepository.create({ ...data, farmId });
}

async function updatePlot(userId, plotId, changes) {
    await requirePlot(userId, plotId);
    return plotRepository.update(plotId, changes);
}

async function deletePlot(userId, plotId) {
    await requirePlot(userId, plotId);
    await plotRepository.remove(plotId);
}

module.exports = {
    requireFarm,
    requirePlot,
    listFarms,
    createFarm,
    updateFarm,
    deleteFarm,
    listPlots,
    createPlot,
    updatePlot,
    deletePlot,
};
