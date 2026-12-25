// Routes: map each URL to its middleware and controller. No logic here.
// Mounted under /api/v1 after requireAuth.
const express = require('express');
const c = require('../controllers/crop.controller');
const { validate } = require('../middleware/validate');
const { uuidParams } = require('../middleware/params');
const { requireAdmin } = require('../middleware/requireAdmin');
const v = require('../validators/crop.validator');

const router = express.Router();
uuidParams(router, 'cropId', 'farmId', 'plotId', 'plantingId', 'activityId', 'harvestId');

// The shared crop list: everyone reads it, admins change it.
router.get('/crops', validate(v.listCropsQuery, 'query'), c.listCrops);
router.post('/crops', requireAdmin, validate(v.createCropSchema), c.createCrop);
router.patch('/crops/:cropId', requireAdmin, validate(v.updateCropSchema), c.updateCrop);
router.delete('/crops/:cropId', requireAdmin, c.deleteCrop);

router.get('/farms/:farmId/plantings', validate(v.listPlantingsQuery, 'query'), c.listPlantings);
router.post('/plots/:plotId/plantings', validate(v.createPlantingSchema), c.createPlanting);
router.get('/plantings/:plantingId', c.getPlanting);
router.patch('/plantings/:plantingId', validate(v.updatePlantingSchema), c.updatePlanting);
router.delete('/plantings/:plantingId', c.deletePlanting);

router.get('/plantings/:plantingId/activities', c.listActivities);
router.post('/plantings/:plantingId/activities', validate(v.createActivitySchema), c.createActivity);
router.patch('/activities/:activityId', validate(v.updateActivitySchema), c.updateActivity);
router.delete('/activities/:activityId', c.deleteActivity);

router.get('/plantings/:plantingId/harvests', c.listHarvests);
router.post('/plantings/:plantingId/harvests', validate(v.createHarvestSchema), c.createHarvest);
router.patch('/harvests/:harvestId', validate(v.updateHarvestSchema), c.updateHarvest);
router.delete('/harvests/:harvestId', c.deleteHarvest);

module.exports = router;
