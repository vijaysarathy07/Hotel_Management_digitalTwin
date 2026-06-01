const db = require('../../config/database');

async function checkIn(roomId, name, checkIn, checkOut) {
  // Mark any existing guest as checked out
  await db.query(
    'UPDATE guests SET checked_out_at = NOW() WHERE room_id = $1 AND checked_out_at IS NULL',
    [roomId]
  );

  const { rows } = await db.query(
    `INSERT INTO guests (room_id, name, check_in, check_out)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [roomId, name, checkIn, checkOut]
  );

  await db.query(
    "UPDATE rooms SET status = 'occupied', updated_at = NOW() WHERE id = $1",
    [roomId]
  );

  return rows[0];
}

async function checkOut(guestId) {
  const { rows } = await db.query(
    `UPDATE guests SET checked_out_at = NOW()
     WHERE id = $1 AND checked_out_at IS NULL RETURNING *`,
    [guestId]
  );
  if (!rows[0]) {
    const err = new Error('Guest not found or already checked out');
    err.status = 404;
    throw err;
  }

  await db.query(
    "UPDATE rooms SET status = 'vacant', updated_at = NOW() WHERE id = $1",
    [rows[0].room_id]
  );

  return rows[0];
}

async function getGuestByRoom(roomId) {
  const { rows } = await db.query(
    'SELECT * FROM guests WHERE room_id = $1 AND checked_out_at IS NULL ORDER BY created_at DESC LIMIT 1',
    [roomId]
  );
  return rows[0] || null;
}

async function getAllActiveGuests() {
  const { rows } = await db.query(`
    SELECT g.*, r.room_number, r.floor
    FROM guests g
    JOIN rooms r ON r.id = g.room_id
    WHERE g.checked_out_at IS NULL
    ORDER BY g.check_in DESC
  `);
  return rows;
}

module.exports = { checkIn, checkOut, getGuestByRoom, getAllActiveGuests };
