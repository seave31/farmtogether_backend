// Routes: map each URL to its middleware and controller. No logic here.
// Mounted under /api/v1 after requireAuth.
const express = require('express');
const c = require('../controllers/livestock.controller');
const { validate } = require('../middleware/validate');
const { uuidParams } = require('../middleware/params');
const { z } = require('../validators/common');
const v = require('../validators/livestock.validator');

const router = express.Router();
uuidParams(router, 'farmId', 'animalId', 'recordId', 'logId');

const healthDueQuery = z.strictObject({ days: z.coerce.number().int().min(0).max(365).default(14) });

router.get('/farms/:farmId/animals', validate(v.listAnimalsQuery, 'query'), c.listAnimals);
router.post('/farms/:farmId/animals', validate(v.createAnimalSchema), c.createAnimal);
router.get('/farms/:farmId/health-due', validate(healthDueQuery, 'query'), c.listHealthDue);
router.get('/animals/:animalId', c.getAnimal);
router.patch('/animals/:animalId', validate(v.updateAnimalSchema), c.updateAnimal);
router.delete('/animals/:animalId', c.deleteAnimal);

router.get('/animals/:animalId/health-records', c.listHealthRecords);
router.post('/animals/:animalId/health-records', validate(v.createHealthRecordSchema), c.createHealthRecord);
router.patch('/health-records/:recordId', validate(v.updateHealthRecordSchema), c.updateHealthRecord);
router.delete('/health-records/:recordId', c.deleteHealthRecord);

router.get('/animals/:animalId/production-logs', c.listProductionLogs);
router.post('/animals/:animalId/production-logs', validate(v.createProductionLogSchema), c.createProductionLog);
router.patch('/production-logs/:logId', validate(v.updateProductionLogSchema), c.updateProductionLog);
router.delete('/production-logs/:logId', c.deleteProductionLog);

module.exports = router;
