import React from 'react';

export default function MenuItemCard({ item, onAdd }) {
  const isEmoji = item.image_url && item.image_url.length <= 4;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex gap-4 items-center">
      {/* Food image / emoji */}
      <div className="w-20 h-20 rounded-xl flex-shrink-0 flex items-center justify-center bg-amber-50 border border-amber-100 overflow-hidden">
        {isEmoji ? (
          <span style={{ fontSize: '2.5rem', lineHeight: 1 }}>{item.image_url}</span>
        ) : item.image_url ? (
          <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <span style={{ fontSize: '2rem' }}>🍽️</span>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 text-base leading-tight">{item.name}</h3>
        {item.description && (
          <p className="text-xs text-gray-400 mt-1 leading-relaxed" style={{
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {item.description}
          </p>
        )}
        <div className="flex items-center justify-between mt-3">
          <span className="text-lg font-bold text-amber-600">
            ${parseFloat(item.price).toFixed(2)}
          </span>
          <button
            onClick={() => onAdd(item)}
            className="bg-amber-500 hover:bg-amber-600 active:scale-95 text-white px-4 py-1.5 rounded-xl text-sm font-semibold transition-all"
          >
            + Add
          </button>
        </div>
      </div>
    </div>
  );
}
