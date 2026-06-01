const roomsService = require('./rooms.service');
const { emitRoomStatusUpdated } = require('../../socket/socket');

async function listRooms(req, res, next) {
  try {
    const rooms = await roomsService.getAllRooms();
    res.json(rooms);
  } catch (err) {
    next(err);
  }
}

async function getRoom(req, res, next) {
  try {
    const room = await roomsService.getRoomById(req.params.id);
    if (!room) return res.status(404).json({ error: 'Room not found' });
    res.json(room);
  } catch (err) {
    next(err);
  }
}

async function patchRoomStatus(req, res, next) {
  try {
    const room = await roomsService.updateRoomStatus(req.params.id, req.body.status);
    emitRoomStatusUpdated(room);
    res.json(room);
  } catch (err) {
    next(err);
  }
}

async function getOccupancyMap(req, res, next) {
  try {
    const map = await roomsService.getOccupancyMap();
    res.json(map);
  } catch (err) {
    next(err);
  }
}

module.exports = { listRooms, getRoom, patchRoomStatus, getOccupancyMap };
