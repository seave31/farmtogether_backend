const { z, date, positiveDecimal, text, optionalText } = require('./common');

const species = z.enum(['cattle', 'buffalo', 'pig', 'chicken', 'duck', 'goat', 'fish', 'other']);
const animalStatus = z.enum(['active', 'sold', 'dead']);

const animal = z.strictObject({
    species,
    breed: optionalText(100),
    tag: optionalText(50),
    quantity: z.number().int().min(1).max(1_000_000),
    sex: z.enum(['male', 'female']).nullable(),
    bornOn: date.nullable(),
    status: animalStatus,
});

const healthRecord = z.strictObject({
    type: z.enum(['vaccine', 'treatment', 'checkup']),
    doneOn: date,
    nextDue: date.nullable(),
    notes: optionalText(1000),
});

const productionLog = z.strictObject({
    type: z.enum(['eggs', 'milk', 'weight']),
    quantity: positiveDecimal(10_000_000_000),
    unit: text(20),
    loggedOn: date,
});

module.exports = {
    listAnimalsQuery: z.strictObject({ species: species.optional(), status: animalStatus.optional() }),
    createAnimalSchema: animal.partial().required({ species: true }),
    updateAnimalSchema: animal.partial(),
    createHealthRecordSchema: healthRecord.partial().required({ type: true, doneOn: true }),
    updateHealthRecordSchema: healthRecord.partial(),
    createProductionLogSchema: productionLog,
    updateProductionLogSchema: productionLog.partial(),
};
