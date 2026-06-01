const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../../middleware/validate');
const ctrl = require('./menu.controller');

router.get('/', ctrl.listItems);
router.get('/available', ctrl.listAvailableItems);
router.get('/:id', ctrl.getItem);
router.post(
  '/',
  [
    body('name').trim().notEmpty(),
    body('category').trim().notEmpty(),
    body('price').isFloat({ min: 0 }),
  ],
  validate,
  ctrl.createItem
);
router.patch('/:id', ctrl.updateItem);
router.delete('/:id', ctrl.deleteItem);

module.exports = router;
