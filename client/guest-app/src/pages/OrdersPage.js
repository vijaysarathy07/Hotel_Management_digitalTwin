import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSocket } from '../hooks/useSocket';

const STATUS_COLORS = {
  pending:   'bg-yellow-100 text-yellow-800',
  preparing: 'bg-blue-100 text-blue-800',
  ready:     'bg-green-100 text-green-800',
  delivered: 'bg-gray-100 text-gray-600',
  cancelled: 'bg-red-100 text-red-600',
};

const STATUS_LABELS = {
  pending:   'Received',
  preparing: 'Preparing',
  ready:     'Ready for pickup',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default function OrdersPage({ roomId }) {
  const [orders, setOrders] = useState([]);
  const socketRef = useSocket(roomId);

  useEffect(() => {
    if (!roomId) return;
    axios.get(`/api/orders/room/${roomId}`).then((r) => setOrders(r.data)).catch(console.error);
  }, [roomId]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const handleUpdate = (updated) => {
      setOrders((prev) =>
        prev.map((o) => o.id === updated.id ? { ...o, status: updated.status } : o)
      );
    };

    socket.on('order:status_updated', handleUpdate);
    return () => socket.off('order:status_updated', handleUpdate);
  }, [socketRef]);

  if (!roomId) {
    return <p className="text-gray-500 text-center py-8">No room information found.</p>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">My Orders</h1>

      {orders.length === 0 && (
        <p className="text-gray-400 text-center py-8">No orders yet.</p>
      )}

      <div className="flex flex-col gap-4">
        {orders.map((order) => (
          <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-gray-400">
                {new Date(order.created_at).toLocaleTimeString()}
              </span>
              <span className={`text-xs font-semibold px-2 py-1 rounded-full ${STATUS_COLORS[order.status]}`}>
                {STATUS_LABELS[order.status]}
              </span>
            </div>

            <ul className="text-sm text-gray-700 space-y-1">
              {(order.items || []).map((item, idx) => (
                <li key={idx} className="flex justify-between">
                  <span>{item.name} × {item.quantity}</span>
                  <span>${(item.quantity * parseFloat(item.unit_price)).toFixed(2)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-3 pt-3 border-t border-gray-100 flex justify-between font-semibold text-gray-900">
              <span>Total</span>
              <span>${parseFloat(order.total).toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
