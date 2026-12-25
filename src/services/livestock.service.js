// Service: animals, health records and production logs.
const { notFound } = require('../errors');
const animalRepository = require('../repositories/animal.repository');
const healthRecordRepository = require('../repositories/healthRecord.repository');
const productionLogRepository = require('../repositories/productionLog.repository');
const { requireFarm } = require('./farm.service');
const { totalsFor } = require('./money.service');

const DAY_MS = 24 * 60 * 60 * 1000;

// ---------- Animals ----------

async function requireAnimal(userId, animalId) {
    const animal = await animalRepository.findOwned(animalId, userId);
    if (!animal) throw notFound('Animal');
    return animal;
}

async function listAnimals(userId, farmId, filters) {
    await requireFarm(userId, farmId);
    return animalRepository.listByFarm(farmId, filters);
}

async function createAnimal(userId, farmId, data) {
    await requireFarm(userId, farmId);
    return animalRepository.create({ ...data, farmId });
}

// The animal with money in and out (feed, vet, sales…).
async function getAnimal(userId, animalId) {
    const animal = await requireAnimal(userId, animalId);
    return { ...animal, money: await totalsFor({ animalId }) };
}

async function updateAnimal(userId, animalId, changes) {
    await requireAnimal(userId, animalId);
    return animalRepository.update(animalId, changes);
}

async function deleteAnimal(userId, animalId) {
    await requireAnimal(userId, animalId);
    await animalRepository.remove(animalId);
}

// ---------- Health records ----------

async function listHealthRecords(userId, animalId) {
    await requireAnimal(userId, animalId);
    return healthRecordRepository.listByAnimal(animalId);
}

async function createHealthRecord(userId, animalId, data) {
    await requireAnimal(userId, animalId);
    return healthRecordRepository.create({ ...data, animalId });
}

async function requireHealthRecord(userId, recordId) {
    if (!(await healthRecordRepository.findOwned(recordId, userId))) throw notFound('Health record');
}

async function updateHealthRecord(userId, recordId, changes) {
    await requireHealthRecord(userId, recordId);
    return healthRecordRepository.update(recordId, changes);
}

async function deleteHealthRecord(userId, recordId) {
    await requireHealthRecord(userId, recordId);
    await healthRecordRepository.remove(recordId);
}

// Vaccines and checkups due in the next `days` days, overdue ones included.
async function listHealthDue(userId, farmId, days) {
    await requireFarm(userId, farmId);
    return healthRecordRepository.listDueByFarm(farmId, new Date(Date.now() + days * DAY_MS));
}

// ---------- Production logs ----------

async function listProductionLogs(userId, animalId) {
    await requireAnimal(userId, animalId);
    return productionLogRepository.listByAnimal(animalId);
}

async function createProductionLog(userId, animalId, data) {
    await requireAnimal(userId, animalId);
    return productionLogRepository.create({ ...data, animalId });
}

async function requireProductionLog(userId, logId) {
    if (!(await productionLogRepository.findOwned(logId, userId))) throw notFound('Production log');
}

async function updateProductionLog(userId, logId, changes) {
    await requireProductionLog(userId, logId);
    return productionLogRepository.update(logId, changes);
}

async function deleteProductionLog(userId, logId) {
    await requireProductionLog(userId, logId);
    await productionLogRepository.remove(logId);
}

module.exports = {
    listAnimals,
    createAnimal,
    getAnimal,
    updateAnimal,
    deleteAnimal,
    listHealthRecords,
    createHealthRecord,
    updateHealthRecord,
    deleteHealthRecord,
    listHealthDue,
    listProductionLogs,
    createProductionLog,
    updateProductionLog,
    deleteProductionLog,
};
