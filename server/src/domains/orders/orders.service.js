const db = require('../../config/database');

const ORDER_STATUSES = ['pending', 'preparing', 'ready', 'delivered', 'cancelled'];

async function placeOrder(roomId, guestId, items) {
  // items: [{ menu_item_id, quantity, unit_price }]
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const { rows: [order] } = await client.query(
      `INSERT INTO orders (room_id, guest_id, status)
       VALUES ($1, $2, 'pending') RETURNING *`,
      [roomId, guestId]
    );

    const itemRows = await Promise.all(
      items.map(({ menu_item_id, quantity, unit_price }) =>
        client.query(
          `INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price)
           VALUES ($1, $2, $3, $4) RETURNING *`,
          [order.id, menu_item_id, quantity, unit_price]
        ).then((r) => r.rows[0])
      )
    );

    const total = itemRows.reduce((sum, i) => sum + i.quantity * parseFloat(i.unit_price), 0);
    const { rows: [updated] } = await client.query(
      'UPDATE orders SET total = $1 WHERE id = $2 RETURNING *',
      [total.toFixed(2), order.id]
    );

    await client.query('COMMIT');
    return { ...updated, items: itemRows };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function getOrderById(id) {
  const { rows: [order] } = await db.query('SELECT * FROM orders WHERE id = $1', [id]);
  if (!order) return null;

  const { rows: items } = await db.query(
    `SELECT oi.*, mi.name, mi.category
     FROM order_items oi
     JOIN menu_items mi ON mi.id = oi.menu_item_id
     WHERE oi.order_id = $1`,
    [id]
  );
  return { ...order, items };
}

async function getOrdersByRoom(roomId, status) {
  let query = `
    SELECT o.*, json_agg(
      json_build_object(
        'id', oi.id, 'menu_item_id', oi.menu_item_id, 'name', mi.name,
        'quantity', oi.quantity, 'unit_price', oi.unit_price, 'image_url', mi.image_url
      )
    ) AS items
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN menu_items mi ON mi.id = oi.menu_item_id
    WHERE o.room_id = $1`;
  const params = [roomId];

  if (status) {
    query += ` AND o.status = $2`;
    params.push(status);
  }

  query += ' GROUP BY o.id ORDER BY o.created_at DESC';
  const { rows } = await db.query(query, params);
  return rows;
}

async function getAllActiveOrders() {
  const { rows } = await db.query(`
    SELECT o.*, r.room_number,
      json_agg(
        json_build_object(
          'id', oi.id, 'menu_item_id', oi.menu_item_id, 'name', mi.name,
          'quantity', oi.quantity, 'unit_price', oi.unit_price, 'image_url', mi.image_url
        )
      ) AS items
    FROM orders o
    JOIN rooms r ON r.id = o.room_id
    JOIN order_items oi ON oi.order_id = o.id
    JOIN menu_items mi ON mi.id = oi.menu_item_id
    WHERE o.status NOT IN ('delivered', 'cancelled')
    GROUP BY o.id, r.room_number
    ORDER BY o.created_at ASC
  `);
  return rows;
}

async function updateOrderStatus(id, status) {
  if (!ORDER_STATUSES.includes(status)) {
    const err = new Error(`Invalid status. Must be one of: ${ORDER_STATUSES.join(', ')}`);
    err.status = 400;
    throw err;
  }

  const tsField = {
    preparing: 'preparing_at',
    ready: 'ready_at',
    delivered: 'delivered_at',
  }[status];

  const setClause = tsField
    ? `status = $1, ${tsField} = NOW(), updated_at = NOW()`
    : 'status = $1, updated_at = NOW()';

  const { rows } = await db.query(
    `UPDATE orders SET ${setClause} WHERE id = $2 RETURNING *`,
    [status, id]
  );
  if (!rows[0]) {
    const err = new Error('Order not found');
    err.status = 404;
    throw err;
  }
  return rows[0];
}

module.exports = {
  placeOrder,
  getOrderById,
  getOrdersByRoom,
  getAllActiveOrders,
  updateOrderStatus,
};
