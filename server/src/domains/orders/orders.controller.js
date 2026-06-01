const ordersService = require('./orders.service');
const { emitOrderPlaced, emitOrderStatusUpdated } = require('../../socket/socket');

async function placeOrder(req, res, next) {
  try {
    const { room_id, guest_id, items } = req.body;
    const order = await ordersService.placeOrder(room_id, guest_id, items);
    emitOrderPlaced(order);
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
}

async function getOrder(req, res, next) {
  try {
    const order = await ordersService.getOrderById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    next(err);
  }
}

async function getOrdersByRoom(req, res, next) {
  try {
    const orders = await ordersService.getOrdersByRoom(req.params.roomId, req.query.status);
    res.json(orders);
  } catch (err) {
    next(err);
  }
}

async function getActiveOrders(req, res, next) {
  try {
    const orders = await ordersService.getAllActiveOrders();
    res.json(orders);
  } catch (err) {
    next(err);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const order = await ordersService.updateOrderStatus(req.params.id, req.body.status);
    emitOrderStatusUpdated(order);
    res.json(order);
  } catch (err) {
    next(err);
  }
}

module.exports = { placeOrder, getOrder, getOrdersByRoom, getActiveOrders, updateOrderStatus };
