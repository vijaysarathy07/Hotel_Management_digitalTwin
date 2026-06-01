const db = require('../../config/database');

async function getAllItems(category) {
  if (category) {
    const { rows } = await db.query(
      'SELECT * FROM menu_items WHERE category = $1 ORDER BY name',
      [category]
    );
    return rows;
  }
  const { rows } = await db.query('SELECT * FROM menu_items ORDER BY category, name');
  return rows;
}

async function getAvailableItems(category) {
  if (category) {
    const { rows } = await db.query(
      'SELECT * FROM menu_items WHERE available = TRUE AND category = $1 ORDER BY name',
      [category]
    );
    return rows;
  }
  const { rows } = await db.query(
    'SELECT * FROM menu_items WHERE available = TRUE ORDER BY category, name'
  );
  return rows;
}

async function getItemById(id) {
  const { rows } = await db.query('SELECT * FROM menu_items WHERE id = $1', [id]);
  return rows[0] || null;
}

async function createItem({ name, category, price, description, image_url }) {
  const { rows } = await db.query(
    `INSERT INTO menu_items (name, category, price, description, image_url)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [name, category, price, description || null, image_url || null]
  );
  return rows[0];
}

async function updateItem(id, updates) {
  const fields = [];
  const values = [];
  let idx = 1;

  for (const [key, val] of Object.entries(updates)) {
    if (['name', 'category', 'price', 'description', 'image_url', 'available'].includes(key)) {
      fields.push(`${key} = $${idx++}`);
      values.push(val);
    }
  }
  if (!fields.length) {
    const err = new Error('No valid fields to update');
    err.status = 400;
    throw err;
  }

  values.push(id);
  const { rows } = await db.query(
    `UPDATE menu_items SET ${fields.join(', ')}, updated_at = NOW()
     WHERE id = $${idx} RETURNING *`,
    values
  );
  if (!rows[0]) {
    const err = new Error('Menu item not found');
    err.status = 404;
    throw err;
  }
  return rows[0];
}

async function deleteItem(id) {
  const { rowCount } = await db.query('DELETE FROM menu_items WHERE id = $1', [id]);
  return rowCount > 0;
}

module.exports = { getAllItems, getAvailableItems, getItemById, createItem, updateItem, deleteItem };
