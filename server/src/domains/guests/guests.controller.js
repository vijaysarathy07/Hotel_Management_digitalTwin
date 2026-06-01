const guestsService = require('./guests.service');

async function listActiveGuests(req, res, next) {
  try {
    const guests = await guestsService.getAllActiveGuests();
    res.json(guests);
  } catch (err) {
    next(err);
  }
}

async function getGuestByRoom(req, res, next) {
  try {
    const guest = await guestsService.getGuestByRoom(req.params.roomId);
    if (!guest) return res.status(404).json({ error: 'No active guest for this room' });
    res.json(guest);
  } catch (err) {
    next(err);
  }
}

async function checkIn(req, res, next) {
  try {
    const { room_id, name, check_in, check_out } = req.body;
    const guest = await guestsService.checkIn(room_id, name, check_in, check_out);
    res.status(201).json(guest);
  } catch (err) {
    next(err);
  }
}

async function checkOut(req, res, next) {
  try {
    const guest = await guestsService.checkOut(req.params.id);
    res.json(guest);
  } catch (err) {
    next(err);
  }
}

module.exports = { listActiveGuests, getGuestByRoom, checkIn, checkOut };
