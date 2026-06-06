import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSocket } from './hooks/useSocket';
import StatCard from './components/StatCard';
import OccupancyMap from './components/OccupancyMap';
import OrderPipeline from './components/OrderPipeline';
import QueriesPanel from './components/QueriesPanel';

export default function DashboardApp() {
  const [rooms, setRooms] = useState([]);
  const [orders, setOrders] = useState([]);
  const [queries, setQueries] = useState([]);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const socketRef = useSocket();

  const touch = () => setLastUpdate(new Date());

  useEffect(() => {
    const load = () => Promise.all([
      axios.get('/api/rooms/occupancy').then((r) => setRooms(r.data)),
      axios.get('/api/orders/active').then((r) => setOrders(r.data)),
      axios.get('/api/queries/open').then((r) => setQueries(r.data)),
    ]).catch(console.error);

    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    socket.on('room:status_updated', (room) => {
      setRooms((prev) => prev.map((r) => r.id === room.id ? { ...r, status: room.status } : r));
      touch();
    });

    socket.on('order:placed', (order) => {
      setOrders((prev) => [order, ...prev]);
      touch();
    });

    socket.on('order:status_updated', (updated) => {
      setOrders((prev) => {
        if (['delivered', 'cancelled'].includes(updated.status)) {
          return prev.filter((o) => o.id !== updated.id);
        }
        return prev.map((o) => o.id === updated.id ? { ...o, status: updated.status } : o);
      });
      touch();
    });

    socket.on('query:submitted', (query) => {
      setQueries((prev) => [query, ...prev]);
      setRooms((prev) =>
        prev.map((r) => r.id === query.room_id ? { ...r, status: 'query' } : r)
      );
      touch();
    });

    socket.on('query:status_updated', (updated) => {
      setQueries((prev) =>
        updated.status === 'resolved'
          ? prev.filter((q) => q.id !== updated.id)
          : prev.map((q) => q.id === updated.id ? { ...q, ...updated } : q)
      );
      touch();
    });

    return () => {
      ['room:status_updated', 'order:placed', 'order:status_updated', 'query:submitted', 'query:status_updated']
        .forEach((e) => socket.off(e));
    };
  }, [socketRef]);

  // Stats
  const occupied = rooms.filter((r) => r.status !== 'vacant').length;
  const occupancy = rooms.length ? Math.round((occupied / rooms.length) * 100) : 0;
  const activeOrders = orders.filter((o) => ['pending', 'preparing', 'ready'].includes(o.status)).length;

  return (
    <div
      className="min-h-screen p-3 md:p-6"
      style={{
        backgroundImage: 'url(/hotel-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Dark overlay for readability */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.82)',
          zIndex: 0,
        }}
      />
      <div style={{ position: 'relative', zIndex: 1 }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <img src="/turyaa-logo.png" alt="Turyaa Chennai" className="h-16 w-auto" />
        </div>
        <div className="text-right">
          <p className="text-slate-400 text-xs">Last update</p>
          <p className="text-slate-300 text-sm font-mono">{lastUpdate.toLocaleTimeString()}</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Occupancy"
          value={`${occupancy}%`}
          sub={`${occupied} / ${rooms.length} rooms`}
          color="text-emerald-400"
        />
        <StatCard
          label="Active Orders"
          value={activeOrders}
          sub="pending + preparing + ready"
          color="text-amber-400"
        />
        <StatCard
          label="Open Queries"
          value={queries.length}
          sub="requiring attention"
          color={queries.length > 0 ? 'text-red-400' : 'text-slate-400'}
        />
        <StatCard
          label="Total Rooms"
          value={rooms.length}
          sub={`${rooms.filter((r) => r.status === 'vacant').length} vacant`}
        />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <OccupancyMap rooms={rooms} />
        </div>
        <div className="flex flex-col gap-6">
          <QueriesPanel queries={queries} />
        </div>
      </div>

      <div className="mt-6">
        <OrderPipeline orders={orders} />
      </div>
      </div>
    </div>
  );
}
