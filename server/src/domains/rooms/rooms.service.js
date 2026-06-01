const db = require('../../config/database');
const redis = require('../../config/redis');

const VALID_STATUSES = ['vacant', 'occupied', 'ordering', 'query'];

async function getAllRooms() {
  const { rows } = await db.query(
    'SELECT * FROM rooms ORDER BY floor, room_number'
  );
  return rows;
}

async function getRoomById(id) {
  const { rows } = await db.query('SELECT * FROM rooms WHERE id = $1', [id]);
  return rows[0] || null;
}

async function updateRoomStatus(id, status) {
  if (!VALID_STATUSES.includes(status)) {
    const err = new Error(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
    err.status = 400;
    throw err;
  }
  const { rows } = await db.query(
    'UPDATE rooms SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
    [status, id]
  );
  if (!rows[0]) {
    const err = new Error('Room not found');
    err.status = 404;
    throw err;
  }
  // Cache live room state in Redis (TTL 1h)
  await redis.set(`room:${id}:status`, status, 'EX', 3600).catch(() => {});
  return rows[0];
}

async function getOccupancyMap() {
  const { rows } = await db.query(`
    SELECT r.id, r.room_number, r.floor, r.type, r.status,
           g.name AS guest_name, g.check_in, g.check_out
    FROM rooms r
    LEFT JOIN guests g ON g.room_id = r.id AND g.checked_out_at IS NULL
    ORDER BY r.floor, r.room_number
  `);
  return rows;
}

module.exports = { getAllRooms, getRoomById, updateRoomStatus, getOccupancyMap };
