const db = require('../../config/database');

const QUERY_TYPES = ['housekeeping', 'maintenance', 'food', 'ac', 'other'];
const QUERY_STATUSES = ['open', 'in-progress', 'resolved'];

async function submitQuery(roomId, guestId, type, description) {
  if (!QUERY_TYPES.includes(type)) {
    const err = new Error(`Invalid type. Must be one of: ${QUERY_TYPES.join(', ')}`);
    err.status = 400;
    throw err;
  }

  const { rows } = await db.query(
    `INSERT INTO queries (room_id, guest_id, type, description, status)
     VALUES ($1, $2, $3, $4, 'open') RETURNING *`,
    [roomId, guestId, type, description]
  );

  // Auto-set room status to 'query' when open concern raised
  await db.query(
    "UPDATE rooms SET status = 'query', updated_at = NOW() WHERE id = $1",
    [roomId]
  );

  return rows[0];
}

async function getQueriesByRoom(roomId) {
  const { rows } = await db.query(
    'SELECT * FROM queries WHERE room_id = $1 ORDER BY created_at DESC',
    [roomId]
  );
  return rows;
}

async function getAllOpenQueries() {
  const { rows } = await db.query(`
    SELECT q.*, r.room_number, g.name AS guest_name
    FROM queries q
    JOIN rooms r ON r.id = q.room_id
    LEFT JOIN guests g ON g.id = q.guest_id
    WHERE q.status != 'resolved'
    ORDER BY q.created_at ASC
  `);
  return rows;
}

async function updateQueryStatus(id, status, assignedTo) {
  if (!QUERY_STATUSES.includes(status)) {
    const err = new Error(`Invalid status. Must be one of: ${QUERY_STATUSES.join(', ')}`);
    err.status = 400;
    throw err;
  }

  const resolvedAt = status === 'resolved' ? 'NOW()' : 'NULL';
  const { rows } = await db.query(
    `UPDATE queries
     SET status = $1,
         assigned_to = COALESCE($2, assigned_to),
         resolved_at = ${resolvedAt},
         updated_at = NOW()
     WHERE id = $3 RETURNING *`,
    [status, assignedTo || null, id]
  );
  if (!rows[0]) {
    const err = new Error('Query not found');
    err.status = 404;
    throw err;
  }

  // When resolved, revert room to 'occupied' if no other open queries
  if (status === 'resolved') {
    const { rows: open } = await db.query(
      "SELECT id FROM queries WHERE room_id = $1 AND status != 'resolved' AND id != $2",
      [rows[0].room_id, id]
    );
    if (open.length === 0) {
      await db.query(
        "UPDATE rooms SET status = 'occupied', updated_at = NOW() WHERE id = $1",
        [rows[0].room_id]
      );
    }
  }

  return rows[0];
}

module.exports = {
  submitQuery,
  getQueriesByRoom,
  getAllOpenQueries,
  updateQueryStatus,
};
