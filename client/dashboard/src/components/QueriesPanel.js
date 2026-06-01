import React from 'react';

const STATUS_STYLE = {
  open:         'bg-red-900 text-red-300 border-red-600',
  'in-progress':'bg-amber-900 text-amber-300 border-amber-600',
  resolved:     'bg-green-900 text-green-300 border-green-700',
};

const TYPE_ICONS = {
  housekeeping: '🧹',
  maintenance:  '🔧',
  food:         '🍽️',
  ac:           '❄️',
  other:        '💬',
};

export default function QueriesPanel({ queries }) {
  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <h2 className="text-white font-bold text-lg mb-4">
        Open Queries
        {queries.length > 0 && (
          <span className="ml-2 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            {queries.length}
          </span>
        )}
      </h2>

      {queries.length === 0 && (
        <p className="text-slate-500 text-sm">No open queries</p>
      )}

      <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
        {queries.map((q) => (
          <div key={q.id} className={`border rounded-lg p-3 ${STATUS_STYLE[q.status]}`}>
            <div className="flex justify-between items-start">
              <span className="font-bold text-sm">
                {TYPE_ICONS[q.type]} Room {q.room_number}
              </span>
              <span className="text-xs opacity-70 capitalize">{q.status}</span>
            </div>
            <p className="text-xs opacity-80 mt-1 line-clamp-2">{q.description}</p>
            {q.assigned_to && (
              <p className="text-xs opacity-60 mt-1">Assigned: {q.assigned_to}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
