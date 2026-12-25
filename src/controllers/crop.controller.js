// Controller: reads the request, calls the service, sends the response.
const cropService = require('../services/crop.service');
const cropDto = require('../dtos/crop.dto');

const uid = (req) => req.user.id;

module.exports = {
    // Crop list
    async listCrops(req, res) {
        const crops = await cropService.listCrops(req.query);
        res.json({ data: crops.map(cropDto.crop) });
    },
    async createCrop(req, res) {
        const crop = await cropService.createCrop(req.body);
        res.status(201).json({ data: cropDto.crop(crop) });
    },
    async updateCrop(req, res) {
        const crop = await cropService.updateCrop(req.params.cropId, req.body);
        res.json({ data: cropDto.crop(crop) });
    },
    async deleteCrop(req, res) {
        await cropService.deleteCrop(req.params.cropId);
        res.status(204).end();
    },

    // Plantings
    async listPlantings(req, res) {
        const plantings = await cropService.listPlantings(uid(req), req.params.farmId, req.query);
        res.json({ data: plantings.map(cropDto.planting) });
    },
    async createPlanting(req, res) {
        const planting = await cropService.createPlanting(uid(req), req.params.plotId, req.body);
        res.status(201).json({ data: cropDto.planting(planting) });
    },
    async getPlanting(req, res) {
        const planting = await cropService.getPlanting(uid(req), req.params.plantingId);
        res.json({ data: cropDto.plantingDetail(planting) });
    },
    async updatePlanting(req, res) {
        const planting = await cropService.updatePlanting(uid(req), req.params.plantingId, req.body);
        res.json({ data: cropDto.planting(planting) });
    },
    async deletePlanting(req, res) {
        await cropService.deletePlanting(uid(req), req.params.plantingId);
        res.status(204).end();
    },

    // Activities
    async listActivities(req, res) {
        const activities = await cropService.listActivities(uid(req), req.params.plantingId);
        res.json({ data: activities.map(cropDto.activity) });
    },
    async createActivity(req, res) {
        const activity = await cropService.createActivity(uid(req), req.params.plantingId, req.body);
        res.status(201).json({ data: cropDto.activity(activity) });
    },
    async updateActivity(req, res) {
        const activity = await cropService.updateActivity(uid(req), req.params.activityId, req.body);
        res.json({ data: cropDto.activity(activity) });
    },
    async deleteActivity(req, res) {
        await cropService.deleteActivity(uid(req), req.params.activityId);
        res.status(204).end();
    },

    // Harvests
    async listHarvests(req, res) {
        const harvests = await cropService.listHarvests(uid(req), req.params.plantingId);
        res.json({ data: harvests.map(cropDto.harvest) });
    },
    async createHarvest(req, res) {
        const harvest = await cropService.createHarvest(uid(req), req.params.plantingId, req.body);
        res.status(201).json({ data: cropDto.harvest(harvest) });
    },
    async updateHarvest(req, res) {
        const harvest = await cropService.updateHarvest(uid(req), req.params.harvestId, req.body);
        res.json({ data: cropDto.harvest(harvest) });
    },
    async deleteHarvest(req, res) {
        await cropService.deleteHarvest(uid(req), req.params.harvestId);
        res.status(204).end();
    },
};
