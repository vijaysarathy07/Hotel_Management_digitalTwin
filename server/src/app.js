require('dotenv').config();
const http = require('http');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { initSocket } = require('./socket/socket');
const { errorHandler } = require('./middleware/errorHandler');

const roomsRouter   = require('./domains/rooms/rooms.routes');
const guestsRouter  = require('./domains/guests/guests.routes');
const menuRouter    = require('./domains/menu/menu.routes');
const ordersRouter  = require('./domains/orders/orders.routes');
const queriesRouter = require('./domains/queries/queries.routes');

const app    = express();
const server = http.createServer(app);

initSocket(server);

const isProd = process.env.NODE_ENV === 'production';

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: isProd ? true : (process.env.CLIENT_ORIGIN || 'http://localhost:3000').split(','),
  credentials: true,
}));
app.use(morgan(isProd ? 'combined' : 'dev'));
app.use(express.json());

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// API routes
app.use('/api/rooms',   roomsRouter);
app.use('/api/guests',  guestsRouter);
app.use('/api/menu',    menuRouter);
app.use('/api/orders',  ordersRouter);
app.use('/api/queries', queriesRouter);

// Serve built React apps in production
if (isProd) {
  const PUBLIC = path.join(__dirname, '..', 'public');

  // Kitchen Display — /kitchen
  app.use('/kitchen', express.static(path.join(PUBLIC, 'kds')));
  app.get('/kitchen/*', (req, res) =>
    res.sendFile(path.join(PUBLIC, 'kds', 'index.html'))
  );

  // Executive Dashboard — /dashboard
  app.use('/dashboard', express.static(path.join(PUBLIC, 'dashboard')));
  app.get('/dashboard/*', (req, res) =>
    res.sendFile(path.join(PUBLIC, 'dashboard', 'index.html'))
  );

  // Guest App — /  (catch-all, must be last)
  app.use(express.static(path.join(PUBLIC, 'guest-app')));
  app.get('*', (req, res) =>
    res.sendFile(path.join(PUBLIC, 'guest-app', 'index.html'))
  );
}

app.use(errorHandler);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Hotel Digital Twin running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
});

module.exports = { app, server };
