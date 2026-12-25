// DTO: the JSON shape of crops, plantings, activities and harvests.
const { num, day } = require('./format');

const crop = (row) => ({
    id: row.id,
    nameEn: row.nameEn,
    nameKm: row.nameKm,
    category: row.category,
    growDays: row.growDays,
});

const activity = (row) => ({
    id: row.id,
    plantingId: row.plantingId,
    type: row.type,
    doneOn: day(row.doneOn),
    notes: row.notes,
    createdAt: row.createdAt,
});

const harvest = (row) => ({
    id: row.id,
    plantingId: row.plantingId,
    harvestedOn: day(row.harvestedOn),
    quantity: num(row.quantity),
    unit: row.unit,
    createdAt: row.createdAt,
});

const planting = (row) => ({
    id: row.id,
    plot: row.plot && { id: row.plot.id, name: row.plot.name, farmId: row.plot.farmId },
    crop: row.crop && crop(row.crop),
    plantedOn: day(row.plantedOn),
    harvestDue: day(row.harvestDue),
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
});

// GET /plantings/:id adds activities, harvests and money totals.
const plantingDetail = (row) => ({
    ...planting(row),
    activities: row.activities.map(activity),
    harvests: row.harvests.map(harvest),
    money: row.money,
});

module.exports = { crop, planting, plantingDetail, activity, harvest };
