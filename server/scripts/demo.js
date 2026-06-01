/**
 * Live demo simulation — calls the REST API so Socket.io events fire
 * and the KDS / dashboard update in real time without any page refresh.
 *
 * Run: node scripts/demo.js
 * Requires the server to be running on PORT 4000.
 */

require('dotenv').config();

const BASE = `http://localhost:${process.env.PORT || 4000}`;

const GUESTS = [
  { name: 'James & Sarah Mitchell', roomNumber: '101' },
  { name: 'Priya Sharma',           roomNumber: '203' },
  { name: 'Carlos Fernandez',       roomNumber: '305' },
  { name: 'Yuki Tanaka',            roomNumber: '102' },
  { name: 'Ahmed Al-Rashid',        roomNumber: '204' },
];

const ORDER_SETS = [
  ['Full English Breakfast', 'Cappuccino', 'Freshly Squeezed Orange Juice'],
  ['Avocado & Poached Egg Toast', 'Flat White', 'Fruit Platter'],
  ['Club Sandwich', 'Truffle Parmesan Fries', 'Soft Drink (can)'],
  ['Grilled Atlantic Salmon', 'Sparkling Water (500ml)', 'Warm Chocolate Fondant'],
  ['Beef Tenderloin', 'Sparkling Lemonade', 'Cheese & Charcuterie Board'],
  ['Paneer Tikka Masala', 'Masala Chai', 'Masala Papad'],
  ['Pasta Carbonara', 'Caesar Salad', 'Cappuccino'],
  ['Beef Burger', 'Chicken Wings', 'Soft Drink (can)'],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${method} ${path} → ${res.status}: ${text}`);
  }
  return res.status === 204 ? null : res.json();
}

async function run() {
  console.log('\n🏨  Hotel Digital Twin — Live Demo');
  console.log('    Make sure the server is running (npm run server)\n');

  // 1. Load rooms and menu
  const rooms = await api('GET', '/api/rooms');
  const menu  = await api('GET', '/api/menu/available');

  function findRoom(number) {
    return rooms.find((r) => r.room_number === number);
  }
  function findItem(nameFrag) {
    return menu.find((m) => m.name.toLowerCase().includes(nameFrag.toLowerCase()));
  }

  // 2. Check in guests
  console.log('📋  Checking in guests...');
  const active = [];

  for (const g of GUESTS) {
    const room = findRoom(g.roomNumber);
    if (!room) { console.warn(`  ⚠ Room ${g.roomNumber} not found`); continue; }

    try {
      const now      = new Date();
      const checkout = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
      const guest = await api('POST', '/api/guests/checkin', {
        room_id:   room.id,
        name:      g.name,
        check_in:  now.toISOString(),
        check_out: checkout.toISOString(),
      });
      active.push({ guest, room });
      console.log(`  ✓  ${g.name} → Room ${g.roomNumber}`);
    } catch (err) {
      console.warn(`  ⚠  Could not check in ${g.name}: ${err.message}`);
    }
    await sleep(400);
  }

  if (!active.length) {
    console.error('\n❌  No guests checked in. Exiting.');
    process.exit(1);
  }

  console.log(`\n🍽️   Placing orders — watch localhost:3001 (KDS) and localhost:3002 (Dashboard)\n`);

  // 3. Place orders staggered — go through the API so socket events fire
  for (let i = 0; i < active.length; i++) {
    const { guest, room } = active[i];
    const orderSet = ORDER_SETS[i % ORDER_SETS.length];

    const items = orderSet
      .map((nameFrag) => {
        const item = findItem(nameFrag);
        if (!item) return null;
        return { menu_item_id: item.id, quantity: 1, unit_price: parseFloat(item.price) };
      })
      .filter(Boolean);

    if (!items.length) continue;

    try {
      const order = await api('POST', '/api/orders', {
        room_id:  room.id,
        guest_id: guest.id,
        items,
      });

      const names = orderSet.join(', ');
      const total = items.reduce((s, i) => s + i.unit_price, 0);
      console.log(`  🛎   Room ${room.room_number} — ${guest.name}`);
      console.log(`        ${names}`);
      console.log(`        Total: $${total.toFixed(2)}`);

      // Schedule live status progression through the API
      progressOrder(order.id, room.room_number);
    } catch (err) {
      console.warn(`  ⚠  Order failed for Room ${room.room_number}: ${err.message}`);
    }

    await sleep(9000); // stagger each order by 9 seconds
  }

  console.log('\n⏳  All orders placed. Watching kitchen progressions...\n');
  await sleep(130000);
  console.log('✅  Demo complete.\n');
  process.exit(0);
}

async function progressOrder(orderId, roomNumber) {
  const preparingDelay = 18000 + Math.random() * 10000;   // 18–28s after placement
  const readyDelay     = preparingDelay + 25000 + Math.random() * 15000; // +25–40s
  const deliveredDelay = readyDelay + 15000 + Math.random() * 10000;     // +15–25s

  await sleep(preparingDelay);
  try {
    await api('PATCH', `/api/orders/${orderId}/status`, { status: 'preparing' });
    console.log(`  🔥  Room ${roomNumber} → PREPARING`);
  } catch (e) { console.warn(`  ⚠  ${e.message}`); }

  await sleep(readyDelay - preparingDelay);
  try {
    await api('PATCH', `/api/orders/${orderId}/status`, { status: 'ready' });
    console.log(`  ✅  Room ${roomNumber} → READY`);
  } catch (e) { console.warn(`  ⚠  ${e.message}`); }

  await sleep(deliveredDelay - readyDelay);
  try {
    await api('PATCH', `/api/orders/${orderId}/status`, { status: 'delivered' });
    console.log(`  🚚  Room ${roomNumber} → DELIVERED`);
  } catch (e) { console.warn(`  ⚠  ${e.message}`); }
}

run().catch((err) => {
  console.error('\n❌  Demo error:', err.message);
  process.exit(1);
});
