import React from 'react';
import { NavLink } from 'react-router-dom';

export default function NavBar({ cartCount, roomNumber, onChangeRoom }) {
  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive ? 'bg-amber-600 text-white' : 'text-gray-700 hover:bg-amber-100'
    }`;

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-2xl mx-auto px-4">
        {/* Top row: brand + room selector */}
        <div className="flex items-center justify-between py-3">
          <span className="font-bold text-amber-700 text-lg">Room Service</span>
          {roomNumber && (
            <button
              onClick={onChangeRoom}
              className="flex items-center gap-2 bg-amber-100 text-amber-800 font-semibold text-sm px-4 py-2 rounded-full hover:bg-amber-200 active:bg-amber-300 transition-colors"
            >
              <span>Room {roomNumber}</span>
              <span className="text-amber-600 text-base leading-none">✕</span>
            </button>
          )}
        </div>

        {/* Bottom row: nav links full width */}
        <div className="flex border-t border-gray-100">
          <NavLink to="/menu" className={linkClass} style={{ flex: 1, textAlign: 'center' }}>Menu</NavLink>
          <NavLink to="/cart" className={linkClass} style={{ flex: 1, textAlign: 'center' }}>
            Cart {cartCount > 0 && (
              <span className="ml-1 bg-amber-600 text-white rounded-full text-xs px-1.5 py-0.5">
                {cartCount}
              </span>
            )}
          </NavLink>
          <NavLink to="/orders" className={linkClass} style={{ flex: 1, textAlign: 'center' }}>Orders</NavLink>
          <NavLink to="/query" className={linkClass} style={{ flex: 1, textAlign: 'center' }}>Help</NavLink>
        </div>
      </div>
    </nav>
  );
}
