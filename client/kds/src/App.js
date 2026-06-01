import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';

const SERVER_URL = process.env.REACT_APP_SERVER_URL || 'http://localhost:4000';

const STATUS_NEXT = {
  pending:   'preparing',
  preparing: 'ready',
  ready:     'delivered',
};

const STATUS_COLORS = {
  pending:   'border-yellow-400 bg-yellow-950',
  preparing: 'border-blue-400 bg-blue-950',
  ready:     'border-green-400 bg-green-950',
};

const STATUS_LABELS = {
  pending:   'NEW ORDER',
  preparing: 'PREPARING',
  ready:     'READY',
};

function elapsed(dateStr) {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return `${diff}s`;
  return `${Math.floor(diff / 60)}m ${diff % 60}s`;
}

function OrderCard({ order, onAdvance }) {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const t = setInterval(() => forceUpdate((n) => n + 1), 5000);
    return () => clearInterval(t);
  }, []);

  const borderColor = STATUS_COLORS[order.status] || 'border-gray-600 bg-gray-900';
  const next = STATUS_NEXT[order.status];

  return (
    <div className={`border-2 ${borderColor} rounded-xl p-4 flex flex-col gap-3`}>
      <div className="flex justify-between items-start">
        <div>
          <span className="text-2xl font-black text-white">Room {order.room_number}</span>
          <div className="text-xs text-gray-400 mt-0.5">{elapsed(order.created_at)} ago</div>
        </div>
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${
          order.status === 'pending' ? 'bg-yellow-400 text-yellow-900' :
          order.status === 'preparing' ? 'bg-blue-400 text-blue-900' :
          'bg-green-400 text-green-900'
        }`}>
          {STATUS_LABELS[order.status]}
        </span>
      </div>

      <ul className="text-sm text-gray-200 space-y-1.5">
        {(order.items || []).map((item, idx) => (
          <li key={idx} className="flex justify-between items-center">
            <span className="font-medium">
              {item.image_url && item.image_url.length <= 4 && (
                <span className="mr-1.5">{item.image_url}</span>
              )}
              {item.name}
            </span>
            <span className="bg-gray-700 text-gray-300 text-xs font-bold px-2 py-0.5 rounded-full ml-2">
              ×{item.quantity}
            </span>
          </li>
        ))}
      </ul>

      {next && (
        <button
          onClick={() => onAdvance(order.id, next)}
          className={`w-full py-2.5 rounded-lg font-bold text-sm transition-colors ${
            next === 'preparing' ? 'bg-blue-500 hover:bg-blue-400 text-white' :
            next === 'ready'     ? 'bg-green-500 hover:bg-green-400 text-white' :
            'bg-gray-500 hover:bg-gray-400 text-white'
          }`}
        >
          Mark as {next.toUpperCase()}
        </button>
      )}
    </div>
  );
}

export default function KDSApp() {
  const [orders, setOrders] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    axios.get('/api/orders/active').then((r) => setOrders(r.data)).catch(console.error);

    const socket = io(SERVER_URL, { transports: ['websocket'] });
    socketRef.current = socket;
    socket.emit('join:kitchen');

    socket.on('order:placed', (order) => {
      setOrders((prev) => [order, ...prev]);
    });

    socket.on('order:status_updated', (updated) => {
      setOrders((prev) => {
        if (['delivered', 'cancelled'].includes(updated.status)) {
          return prev.filter((o) => o.id !== updated.id);
        }
        return prev.map((o) => o.id === updated.id ? { ...o, status: updated.status } : o);
      });
    });

    return () => socket.disconnect();
  }, []);

  const advanceStatus = async (orderId, newStatus) => {
    try {
      await axios.patch(`/api/orders/${orderId}/status`, { status: newStatus });
    } catch (err) {
      console.error('Failed to update order status', err);
    }
  };

  const cols = {
    pending:   orders.filter((o) => o.status === 'pending'),
    preparing: orders.filter((o) => o.status === 'preparing'),
    ready:     orders.filter((o) => o.status === 'ready'),
  };

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-black text-white">Kitchen Display</h1>
        <span className="text-gray-400 text-sm">{new Date().toLocaleTimeString()}</span>
      </div>

      <div className="grid grid-cols-3 gap-6 h-full">
        {Object.entries(cols).map(([status, colOrders]) => (
          <div key={status}>
            <div className="flex items-center gap-2 mb-4">
              <h2 className={`text-lg font-bold uppercase tracking-wider ${
                status === 'pending' ? 'text-yellow-400' :
                status === 'preparing' ? 'text-blue-400' : 'text-green-400'
              }`}>
                {status}
              </h2>
              <span className="bg-gray-700 text-gray-300 text-xs font-bold px-2 py-0.5 rounded-full">
                {colOrders.length}
              </span>
            </div>

            <div className="flex flex-col gap-4">
              {colOrders.map((order) => (
                <OrderCard key={order.id} order={order} onAdvance={advanceStatus} />
              ))}
              {colOrders.length === 0 && (
                <div className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center text-gray-600 text-sm">
                  No orders
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
