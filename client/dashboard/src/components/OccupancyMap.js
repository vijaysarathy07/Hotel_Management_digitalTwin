import React from 'react';

const STATUS_STYLE = {
  vacant:   'bg-slate-700 text-slate-400 border-slate-600',
  occupied: 'bg-emerald-900 text-emerald-300 border-emerald-600',
  ordering: 'bg-amber-900 text-amber-300 border-amber-500',
  query:    'bg-red-900 text-red-300 border-red-500 animate-pulse',
};

export default function OccupancyMap({ rooms }) {
  const floors = [...new Set(rooms.map((r) => r.floor))].sort((a, b) => b - a);

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <h2 className="text-white font-bold text-lg mb-4">Room Occupancy</h2>

      <div className="flex gap-3 flex-wrap mb-4 text-xs">
        {[['vacant','Vacant'],['occupied','Occupied'],['ordering','Ordering'],['query','Query']].map(([s, l]) => (
          <div key={s} className="flex items-center gap-1.5">
            <div className={`w-3 h-3 rounded border ${STATUS_STYLE[s].split(' ').slice(0,2).join(' ')}`} />
            <span className="text-slate-400">{l}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        {floors.map((floor) => (
          <div key={floor}>
            <p className="text-slate-500 text-xs mb-2">Floor {floor}</p>
            <div className="flex flex-wrap gap-2">
              {rooms.filter((r) => r.floor === floor).map((room) => (
                <div
                  key={room.id}
                  className={`border rounded-lg px-3 py-2 text-center min-w-[60px] ${STATUS_STYLE[room.status]}`}
                  title={room.guest_name ? `Guest: ${room.guest_name}` : ''}
                >
                  <div className="font-bold text-sm">{room.room_number}</div>
                  <div className="text-xs capitalize opacity-70">{room.status}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
