const { z, date, id, positiveDecimal, text, optionalText } = require('./common');

const category = z.enum(['rice', 'vegetable', 'fruit', 'other']);
const plantingStatus = z.enum(['growing', 'harvested', 'failed']);

const crop = z.strictObject({
    nameEn: text(100),
    nameKm: text(100),
    category,
    growDays: z.number().int().min(1).max(2000).nullable(),
});

const planting = z.strictObject({
    cropId: id,
    plantedOn: date,
    harvestDue: date.nullable(),
    status: plantingStatus,
});

const activity = z.strictObject({
    type: z.enum(['water', 'fertilize', 'spray', 'weed', 'other']),
    doneOn: date,
    notes: optionalText(1000),
});

const harvest = z.strictObject({
    harvestedOn: date,
    quantity: positiveDecimal(10_000_000_000),
    unit: z.enum(['kg', 'ton']),
});

module.exports = {
    listCropsQuery: z.strictObject({ q: z.string().trim().max(100).optional(), category: category.optional() }),
    createCropSchema: crop.partial().required({ nameEn: true, nameKm: true, category: true }),
    updateCropSchema: crop.partial(),
    listPlantingsQuery: z.strictObject({ plotId: id.optional(), status: plantingStatus.optional() }),
    createPlantingSchema: planting.partial().required({ cropId: true, plantedOn: true }),
    updatePlantingSchema: planting.partial(),
    createActivitySchema: activity.partial().required({ type: true, doneOn: true }),
    updateActivitySchema: activity.partial(),
    createHarvestSchema: harvest,
    updateHarvestSchema: harvest.partial(),
};
