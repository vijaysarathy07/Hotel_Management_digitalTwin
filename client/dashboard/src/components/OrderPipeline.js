import React from 'react';

const STATUS_STYLE = {
  pending:   'bg-yellow-900 border-yellow-500 text-yellow-300',
  preparing: 'bg-blue-900 border-blue-500 text-blue-300',
  ready:     'bg-green-900 border-green-500 text-green-300',
};

export default function OrderPipeline({ orders }) {
  const cols = {
    pending:   orders.filter((o) => o.status === 'pending'),
    preparing: orders.filter((o) => o.status === 'preparing'),
    ready:     orders.filter((o) => o.status === 'ready'),
  };

  return (
    <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
      <h2 className="text-white font-bold text-lg mb-4">Active Orders</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {Object.entries(cols).map(([status, colOrders]) => (
          <div key={status}>
            <p className={`text-xs font-bold uppercase mb-2 ${
              status === 'pending' ? 'text-yellow-400' :
              status === 'preparing' ? 'text-blue-400' : 'text-green-400'
            }`}>
              {status} ({colOrders.length})
            </p>
            <div className="flex flex-col gap-2">
              {colOrders.map((o) => (
                <div key={o.id} className={`border rounded-lg p-2 text-xs ${STATUS_STYLE[status]}`}>
                  <div className="font-bold">Room {o.room_number}</div>
                  <div className="opacity-70 mt-0.5">
                    {(o.items || []).map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                  </div>
                </div>
              ))}
              {colOrders.length === 0 && (
                <div className="text-slate-600 text-xs py-2">None</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
