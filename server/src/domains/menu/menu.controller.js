const menuService = require('./menu.service');

async function listItems(req, res, next) {
  try {
    const items = await menuService.getAllItems(req.query.category);
    res.json(items);
  } catch (err) {
    next(err);
  }
}

async function listAvailableItems(req, res, next) {
  try {
    const items = await menuService.getAvailableItems(req.query.category);
    res.json(items);
  } catch (err) {
    next(err);
  }
}

async function getItem(req, res, next) {
  try {
    const item = await menuService.getItemById(req.params.id);
    if (!item) return res.status(404).json({ error: 'Menu item not found' });
    res.json(item);
  } catch (err) {
    next(err);
  }
}

async function createItem(req, res, next) {
  try {
    const item = await menuService.createItem(req.body);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
}

async function updateItem(req, res, next) {
  try {
    const item = await menuService.updateItem(req.params.id, req.body);
    res.json(item);
  } catch (err) {
    next(err);
  }
}

async function deleteItem(req, res, next) {
  try {
    const deleted = await menuService.deleteItem(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Menu item not found' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

module.exports = { listItems, listAvailableItems, getItem, createItem, updateItem, deleteItem };
