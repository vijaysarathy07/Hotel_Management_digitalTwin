import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MenuItemCard from '../components/MenuItemCard';

const CATEGORIES = ['breakfast', 'lunch', 'dinner', 'beverages', 'snacks'];

export default function MenuPage({ addToCart }) {
  const [items, setItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('breakfast');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/menu/available')
      .then((r) => setItems(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = items.filter((i) => i.category === activeCategory);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Room Service Menu</h1>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              activeCategory === cat
                ? 'bg-amber-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-amber-400'
            }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {loading && <p className="text-gray-500 text-center py-8">Loading menu...</p>}

      {!loading && filtered.length === 0 && (
        <p className="text-gray-400 text-center py-8">No items in this category</p>
      )}

      <div className="flex flex-col gap-3">
        {filtered.map((item) => (
          <MenuItemCard key={item.id} item={item} onAdd={addToCart} />
        ))}
      </div>
    </div>
  );
}
