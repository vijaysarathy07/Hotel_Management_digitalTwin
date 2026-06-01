const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validate');
const ctrl = require('./orders.controller');

router.get('/active', ctrl.getActiveOrders);
router.get('/room/:roomId', ctrl.getOrdersByRoom);
router.get('/:id', ctrl.getOrder);

router.post(
  '/',
  [
    body('room_id').notEmpty(),
    body('guest_id').notEmpty(),
    body('items').isArray({ min: 1 }),
    body('items.*.menu_item_id').notEmpty(),
    body('items.*.quantity').isInt({ min: 1 }),
    body('items.*.unit_price').isFloat({ min: 0 }),
  ],
  validate,
  ctrl.placeOrder
);

router.patch(
  '/:id/status',
  [body('status').isIn(['pending', 'preparing', 'ready', 'delivered', 'cancelled'])],
  validate,
  ctrl.updateOrderStatus
);

module.exports = router;
