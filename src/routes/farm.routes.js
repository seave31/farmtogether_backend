// Routes: map each URL to its middleware and controller. No logic here.
// Mounted under /api/v1 after requireAuth.
const express = require('express');
const c = require('../controllers/farm.controller');
const { validate } = require('../middleware/validate');
const { uuidParams } = require('../middleware/params');
const v = require('../validators/farm.validator');

const router = express.Router();
uuidParams(router, 'farmId', 'plotId');

router.get('/farms', c.listFarms);
router.post('/farms', validate(v.createFarmSchema), c.createFarm);
router.get('/farms/:farmId', c.getFarm);
router.patch('/farms/:farmId', validate(v.updateFarmSchema), c.updateFarm);
router.delete('/farms/:farmId', c.deleteFarm);

router.get('/farms/:farmId/plots', c.listPlots);
router.post('/farms/:farmId/plots', validate(v.createPlotSchema), c.createPlot);
router.get('/plots/:plotId', c.getPlot);
router.patch('/plots/:plotId', validate(v.updatePlotSchema), c.updatePlot);
router.delete('/plots/:plotId', c.deletePlot);

module.exports = router;
