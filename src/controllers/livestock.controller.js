// Controller: reads the request, calls the service, sends the response.
const livestockService = require('../services/livestock.service');
const livestockDto = require('../dtos/livestock.dto');

const uid = (req) => req.user.id;

module.exports = {
    // Animals
    async listAnimals(req, res) {
        const animals = await livestockService.listAnimals(uid(req), req.params.farmId, req.query);
        res.json({ data: animals.map(livestockDto.animal) });
    },
    async createAnimal(req, res) {
        const animal = await livestockService.createAnimal(uid(req), req.params.farmId, req.body);
        res.status(201).json({ data: livestockDto.animal(animal) });
    },
    async getAnimal(req, res) {
        const animal = await livestockService.getAnimal(uid(req), req.params.animalId);
        res.json({ data: livestockDto.animalDetail(animal) });
    },
    async updateAnimal(req, res) {
        const animal = await livestockService.updateAnimal(uid(req), req.params.animalId, req.body);
        res.json({ data: livestockDto.animal(animal) });
    },
    async deleteAnimal(req, res) {
        await livestockService.deleteAnimal(uid(req), req.params.animalId);
        res.status(204).end();
    },

    // Health records
    async listHealthRecords(req, res) {
        const records = await livestockService.listHealthRecords(uid(req), req.params.animalId);
        res.json({ data: records.map(livestockDto.healthRecord) });
    },
    async createHealthRecord(req, res) {
        const record = await livestockService.createHealthRecord(uid(req), req.params.animalId, req.body);
        res.status(201).json({ data: livestockDto.healthRecord(record) });
    },
    async updateHealthRecord(req, res) {
        const record = await livestockService.updateHealthRecord(uid(req), req.params.recordId, req.body);
        res.json({ data: livestockDto.healthRecord(record) });
    },
    async deleteHealthRecord(req, res) {
        await livestockService.deleteHealthRecord(uid(req), req.params.recordId);
        res.status(204).end();
    },
    async listHealthDue(req, res) {
        const records = await livestockService.listHealthDue(uid(req), req.params.farmId, req.query.days);
        res.json({ data: records.map(livestockDto.healthRecord) });
    },

    // Production logs
    async listProductionLogs(req, res) {
        const logs = await livestockService.listProductionLogs(uid(req), req.params.animalId);
        res.json({ data: logs.map(livestockDto.productionLog) });
    },
    async createProductionLog(req, res) {
        const log = await livestockService.createProductionLog(uid(req), req.params.animalId, req.body);
        res.status(201).json({ data: livestockDto.productionLog(log) });
    },
    async updateProductionLog(req, res) {
        const log = await livestockService.updateProductionLog(uid(req), req.params.logId, req.body);
        res.json({ data: livestockDto.productionLog(log) });
    },
    async deleteProductionLog(req, res) {
        await livestockService.deleteProductionLog(uid(req), req.params.logId);
        res.status(204).end();
    },
};
