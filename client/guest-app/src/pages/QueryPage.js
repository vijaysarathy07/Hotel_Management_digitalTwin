import React, { useState, useEffect } from 'react';
import axios from 'axios';

const QUERY_TYPES = ['housekeeping', 'maintenance', 'food', 'ac', 'other'];
const TYPE_LABELS = {
  housekeeping: 'Housekeeping',
  maintenance:  'Maintenance',
  food:         'Food & Beverage',
  ac:           'AC / Temperature',
  other:        'Other',
};

export default function QueryPage({ roomId, guestId }) {
  const [type, setType] = useState('housekeeping');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const [queries, setQueries] = useState([]);

  useEffect(() => {
    if (!roomId) return;
    axios.get(`/api/queries/room/${roomId}`).then((r) => setQueries(r.data)).catch(console.error);
  }, [roomId, submitted]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim()) return;
    if (!roomId || !guestId) {
      setError('Room information missing.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await axios.post('/api/queries', { room_id: roomId, guest_id: guestId, type, description });
      setDescription('');
      setSubmitted((s) => !s);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Request Help</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {QUERY_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`py-2 px-3 rounded-lg text-sm font-medium border transition-colors ${
                type === t ? 'bg-amber-600 text-white border-amber-600' : 'border-gray-200 text-gray-700 hover:border-amber-400'
              }`}
            >
              {TYPE_LABELS[t]}
            </button>
          ))}
        </div>

        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          placeholder="Describe your request..."
          className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
        />

        {error && <p className="text-sm text-red-600 mt-2">{error}</p>}

        <button
          type="submit"
          disabled={submitting || !description.trim()}
          className="mt-3 w-full bg-amber-600 text-white py-2.5 rounded-xl font-semibold hover:bg-amber-700 disabled:opacity-50 transition-colors"
        >
          {submitting ? 'Sending...' : 'Send Request'}
        </button>
      </form>

      {queries.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Your Requests</h2>
          <div className="flex flex-col gap-3">
            {queries.map((q) => (
              <div key={q.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-900">{TYPE_LABELS[q.type]}</span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    q.status === 'resolved' ? 'bg-green-100 text-green-700' :
                    q.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {q.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{q.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
