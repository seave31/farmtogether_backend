// DTO: the JSON shape of animals, health records and production logs.
const { num, day } = require('./format');

const animal = (row) => ({
    id: row.id,
    farmId: row.farmId,
    species: row.species,
    breed: row.breed,
    tag: row.tag,
    quantity: row.quantity,
    sex: row.sex,
    bornOn: day(row.bornOn),
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
});

// GET /animals/:id adds money totals.
const animalDetail = (row) => ({ ...animal(row), money: row.money });

const healthRecord = (row) => ({
    id: row.id,
    animalId: row.animalId,
    type: row.type,
    doneOn: day(row.doneOn),
    nextDue: day(row.nextDue),
    notes: row.notes,
    createdAt: row.createdAt,
    ...(row.animal && { animal: { id: row.animal.id, species: row.animal.species, tag: row.animal.tag } }),
});

const productionLog = (row) => ({
    id: row.id,
    animalId: row.animalId,
    type: row.type,
    quantity: num(row.quantity),
    unit: row.unit,
    loggedOn: day(row.loggedOn),
    createdAt: row.createdAt,
});

module.exports = { animal, animalDetail, healthRecord, productionLog };
