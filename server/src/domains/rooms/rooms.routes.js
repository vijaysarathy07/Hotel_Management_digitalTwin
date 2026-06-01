const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validate');
const ctrl = require('./rooms.controller');

router.get('/', ctrl.listRooms);
router.get('/occupancy', ctrl.getOccupancyMap);
router.get('/:id', ctrl.getRoom);
router.patch(
  '/:id/status',
  [body('status').isIn(['vacant', 'occupied', 'ordering', 'query'])],
  validate,
  ctrl.patchRoomStatus
);

module.exports = router;
