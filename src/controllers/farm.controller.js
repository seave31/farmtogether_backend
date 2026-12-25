// Controller: reads the request, calls the service, sends the response.
const farmService = require('../services/farm.service');
const farmDto = require('../dtos/farm.dto');

const uid = (req) => req.user.id;

module.exports = {
    // Farms
    async listFarms(req, res) {
        const farms = await farmService.listFarms(uid(req));
        res.json({ data: farms.map(farmDto.farm) });
    },
    async getFarm(req, res) {
        const farm = await farmService.requireFarm(uid(req), req.params.farmId);
        res.json({ data: farmDto.farm(farm) });
    },
    async createFarm(req, res) {
        const farm = await farmService.createFarm(uid(req), req.body);
        res.status(201).json({ data: farmDto.farm(farm) });
    },
    async updateFarm(req, res) {
        const farm = await farmService.updateFarm(uid(req), req.params.farmId, req.body);
        res.json({ data: farmDto.farm(farm) });
    },
    async deleteFarm(req, res) {
        await farmService.deleteFarm(uid(req), req.params.farmId);
        res.status(204).end();
    },

    // Plots
    async listPlots(req, res) {
        const plots = await farmService.listPlots(uid(req), req.params.farmId);
        res.json({ data: plots.map(farmDto.plot) });
    },
    async createPlot(req, res) {
        const plot = await farmService.createPlot(uid(req), req.params.farmId, req.body);
        res.status(201).json({ data: farmDto.plot(plot) });
    },
    async getPlot(req, res) {
        const plot = await farmService.requirePlot(uid(req), req.params.plotId);
        res.json({ data: farmDto.plot(plot) });
    },
    async updatePlot(req, res) {
        const plot = await farmService.updatePlot(uid(req), req.params.plotId, req.body);
        res.json({ data: farmDto.plot(plot) });
    },
    async deletePlot(req, res) {
        await farmService.deletePlot(uid(req), req.params.plotId);
        res.status(204).end();
    },
};
