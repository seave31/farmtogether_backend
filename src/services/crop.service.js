// Service: the shared crop list, plantings, crop activities and harvests.
const { ApiError, notFound } = require('../errors');
const cropRepository = require('../repositories/crop.repository');
const plantingRepository = require('../repositories/planting.repository');
const activityRepository = require('../repositories/cropActivity.repository');
const harvestRepository = require('../repositories/harvest.repository');
const { requireFarm, requirePlot } = require('./farm.service');
const { totalsFor } = require('./money.service');

const DAY_MS = 24 * 60 * 60 * 1000;

const invalid = (field, message) =>
    new ApiError(400, 'VALIDATION_ERROR', 'Some fields are invalid', { [field]: message });

// ---------- Crop list (admins edit it) ----------

const listCrops = (filters) => cropRepository.list(filters);

const createCrop = (data) => cropRepository.create(data);

async function updateCrop(cropId, changes) {
    if (!(await cropRepository.findById(cropId))) throw notFound('Crop');
    return cropRepository.update(cropId, changes);
}

async function deleteCrop(cropId) {
    if (!(await cropRepository.findById(cropId))) throw notFound('Crop');
    await cropRepository.remove(cropId);
}

// ---------- Plantings ----------

async function requirePlanting(userId, plantingId) {
    const planting = await plantingRepository.findOwned(plantingId, userId);
    if (!planting) throw notFound('Planting');
    return planting;
}

async function findCrop(cropId) {
    const crop = await cropRepository.findById(cropId);
    if (!crop) throw invalid('cropId', 'Unknown crop');
    return crop;
}

function checkDates(plantedOn, harvestDue) {
    if (harvestDue && harvestDue < plantedOn) {
        throw invalid('harvestDue', 'Must be on or after plantedOn');
    }
}

async function listPlantings(userId, farmId, filters) {
    await requireFarm(userId, farmId);
    return plantingRepository.listByFarm(farmId, filters);
}

// When harvestDue is not given, it is worked out from the crop's growing days.
async function createPlanting(userId, plotId, data) {
    await requirePlot(userId, plotId);
    const crop = await findCrop(data.cropId);
    const harvestDue = data.harvestDue !== undefined
        ? data.harvestDue
        : crop.growDays && new Date(data.plantedOn.getTime() + crop.growDays * DAY_MS);
    checkDates(data.plantedOn, harvestDue);
    return plantingRepository.create({ ...data, harvestDue: harvestDue || null, plotId });
}

// The planting with its activities, harvests and money in and out.
async function getPlanting(userId, plantingId) {
    const planting = await plantingRepository.findOwnedDetail(plantingId, userId);
    if (!planting) throw notFound('Planting');
    return { ...planting, money: await totalsFor({ plantingId }) };
}

async function updatePlanting(userId, plantingId, changes) {
    const planting = await requirePlanting(userId, plantingId);
    if (changes.cropId) await findCrop(changes.cropId);
    checkDates(changes.plantedOn ?? planting.plantedOn,
        changes.harvestDue !== undefined ? changes.harvestDue : planting.harvestDue);
    return plantingRepository.update(plantingId, changes);
}

async function deletePlanting(userId, plantingId) {
    await requirePlanting(userId, plantingId);
    await plantingRepository.remove(plantingId);
}

// ---------- Activities ----------

async function listActivities(userId, plantingId) {
    await requirePlanting(userId, plantingId);
    return activityRepository.listByPlanting(plantingId);
}

async function createActivity(userId, plantingId, data) {
    await requirePlanting(userId, plantingId);
    return activityRepository.create({ ...data, plantingId });
}

async function requireActivity(userId, activityId) {
    if (!(await activityRepository.findOwned(activityId, userId))) throw notFound('Activity');
}

async function updateActivity(userId, activityId, changes) {
    await requireActivity(userId, activityId);
    return activityRepository.update(activityId, changes);
}

async function deleteActivity(userId, activityId) {
    await requireActivity(userId, activityId);
    await activityRepository.remove(activityId);
}

// ---------- Harvests ----------

async function listHarvests(userId, plantingId) {
    await requirePlanting(userId, plantingId);
    return harvestRepository.listByPlanting(plantingId);
}

async function createHarvest(userId, plantingId, data) {
    await requirePlanting(userId, plantingId);
    return harvestRepository.create({ ...data, plantingId });
}

async function requireHarvest(userId, harvestId) {
    if (!(await harvestRepository.findOwned(harvestId, userId))) throw notFound('Harvest');
}

async function updateHarvest(userId, harvestId, changes) {
    await requireHarvest(userId, harvestId);
    return harvestRepository.update(harvestId, changes);
}

async function deleteHarvest(userId, harvestId) {
    await requireHarvest(userId, harvestId);
    await harvestRepository.remove(harvestId);
}

module.exports = {
    listCrops,
    createCrop,
    updateCrop,
    deleteCrop,
    listPlantings,
    createPlanting,
    getPlanting,
    updatePlanting,
    deletePlanting,
    listActivities,
    createActivity,
    updateActivity,
    deleteActivity,
    listHarvests,
    createHarvest,
    updateHarvest,
    deleteHarvest,
};
