import React, { useState, useEffect } from 'react';
import axios from 'axios';

const TYPE_BADGE = {
  standard: 'bg-gray-100 text-gray-600',
  deluxe:   'bg-blue-100 text-blue-700',
  suite:    'bg-amber-100 text-amber-700',
};

export default function RoomSelectPage({ onEnter }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [entering, setEntering] = useState(null);
  const [name, setName] = useState('Test Guest');

  useEffect(() => {
    axios.get('/api/rooms').then((r) => setRooms(r.data)).finally(() => setLoading(false));
  }, []);

  const enter = async (room) => {
    setEntering(room.id);
    try {
      const now = new Date();
      const checkout = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
      const { data: guest } = await axios.post('/api/guests/checkin', {
        room_id:   room.id,
        name:      name || 'Test Guest',
        check_in:  now.toISOString(),
        check_out: checkout.toISOString(),
      });
      onEnter(room.id, guest.id, room.room_number);
    } catch (err) {
      console.error(err);
    } finally {
      setEntering(null);
    }
  };

  const floors = [...new Set(rooms.map((r) => r.floor))].sort();

  return (
    <div className="min-h-screen bg-amber-50 flex flex-col items-center py-10 px-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🏨</div>
          <h1 className="text-3xl font-black text-gray-900">Welcome</h1>
          <p className="text-gray-500 mt-1">Select your room to continue</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
          <label className="text-sm font-medium text-gray-600 block mb-1">Your name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            placeholder="Enter your name"
          />
        </div>

        {loading && <p className="text-center text-gray-400">Loading rooms...</p>}

        {floors.map((floor) => (
          <div key={floor} className="mb-5">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
              Floor {floor}
            </p>
            <div className="grid grid-cols-3 gap-3">
              {rooms.filter((r) => r.floor === floor).map((room) => (
                <button
                  key={room.id}
                  onClick={() => enter(room)}
                  disabled={entering === room.id}
                  className="bg-white border border-gray-200 rounded-2xl p-4 text-center hover:border-amber-400 hover:shadow-md active:scale-95 transition-all disabled:opacity-50"
                >
                  <div className="text-2xl font-black text-gray-900">{room.room_number}</div>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full mt-1 inline-block capitalize ${TYPE_BADGE[room.type]}`}>
                    {room.type}
                  </span>
                  {entering === room.id && (
                    <div className="text-xs text-amber-600 mt-1">Entering...</div>
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
