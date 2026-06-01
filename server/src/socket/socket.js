const { Server } = require('socket.io');

// Socket.io rooms (namespaces by role)
const ROOMS = {
  KITCHEN: 'kitchen',
  DASHBOARD: 'dashboard',
  guestRoom: (roomId) => `room:${roomId}`,
};

let io;

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: (process.env.CLIENT_ORIGIN || '').split(','),
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Client identifies itself by joining a channel
    socket.on('join:kitchen', () => {
      socket.join(ROOMS.KITCHEN);
      console.log(`${socket.id} joined kitchen`);
    });

    socket.on('join:dashboard', () => {
      socket.join(ROOMS.DASHBOARD);
      console.log(`${socket.id} joined dashboard`);
    });

    socket.on('join:room', (roomId) => {
      socket.join(ROOMS.guestRoom(roomId));
      console.log(`${socket.id} joined room ${roomId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

// --- Emit helpers (called from controllers) ---

function emitOrderPlaced(order) {
  if (!io) return;
  // Guest placed order → notify kitchen and dashboard
  io.to(ROOMS.KITCHEN).emit('order:placed', order);
  io.to(ROOMS.DASHBOARD).emit('order:placed', order);
}

function emitOrderStatusUpdated(order) {
  if (!io) return;
  // Kitchen updated status → notify the specific guest room and dashboard
  io.to(ROOMS.guestRoom(order.room_id)).emit('order:status_updated', order);
  io.to(ROOMS.DASHBOARD).emit('order:status_updated', order);
  io.to(ROOMS.KITCHEN).emit('order:status_updated', order);
}

function emitQuerySubmitted(query) {
  if (!io) return;
  // Guest submitted a concern → notify dashboard
  io.to(ROOMS.DASHBOARD).emit('query:submitted', query);
}

function emitQueryStatusUpdated(query) {
  if (!io) return;
  // Staff resolved query → notify guest room and dashboard
  io.to(ROOMS.guestRoom(query.room_id)).emit('query:status_updated', query);
  io.to(ROOMS.DASHBOARD).emit('query:status_updated', query);
}

function emitRoomStatusUpdated(room) {
  if (!io) return;
  io.to(ROOMS.DASHBOARD).emit('room:status_updated', room);
}

module.exports = {
  initSocket,
  emitOrderPlaced,
  emitOrderStatusUpdated,
  emitQuerySubmitted,
  emitQueryStatusUpdated,
  emitRoomStatusUpdated,
};
