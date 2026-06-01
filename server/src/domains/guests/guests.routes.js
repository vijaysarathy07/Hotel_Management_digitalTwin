const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validate');
const ctrl = require('./guests.controller');

router.get('/', ctrl.listActiveGuests);
router.get('/room/:roomId', ctrl.getGuestByRoom);
router.post(
  '/checkin',
  [
    body('room_id').notEmpty(),
    body('name').trim().notEmpty(),
    body('check_in').isISO8601(),
    body('check_out').isISO8601(),
  ],
  validate,
  ctrl.checkIn
);
router.post('/:id/checkout', ctrl.checkOut);

module.exports = router;
