const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validate');
const ctrl = require('./queries.controller');

router.get('/open', ctrl.getOpenQueries);
router.get('/room/:roomId', ctrl.getQueriesByRoom);

router.post(
  '/',
  [
    body('room_id').notEmpty(),
    body('guest_id').notEmpty(),
    body('type').isIn(['housekeeping', 'maintenance', 'food', 'ac', 'other']),
    body('description').trim().notEmpty(),
  ],
  validate,
  ctrl.submitQuery
);

router.patch(
  '/:id/status',
  [body('status').isIn(['open', 'in-progress', 'resolved'])],
  validate,
  ctrl.updateQueryStatus
);

module.exports = router;
