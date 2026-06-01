require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

async function seed() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'hotel_twin',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
  });

  await client.connect();
  console.log('Seeding database...');
  // Always refresh menu items with latest data (including emojis)
  await client.query('DELETE FROM menu_items');
  const sql = fs.readFileSync(path.join(__dirname, '..', 'seeds', 'seed.sql'), 'utf8');
  await client.query(sql);
  console.log('Seed complete');
  await client.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
