import React from 'react';
import { NavLink } from 'react-router-dom';

export default function NavBar({ cartCount, roomNumber, onChangeRoom }) {
  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive ? 'bg-amber-600 text-white' : 'text-gray-700 hover:bg-amber-100'
    }`;

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-bold text-amber-700 text-lg">Room Service</span>
          {roomNumber && (
            <button
              onClick={onChangeRoom}
              className="text-xs bg-amber-100 text-amber-700 font-semibold px-2 py-1 rounded-full hover:bg-amber-200 transition-colors"
            >
              Room {roomNumber} ✕
            </button>
          )}
        </div>
        <div className="flex gap-1">
          <NavLink to="/menu" className={linkClass}>Menu</NavLink>
          <NavLink to="/cart" className={linkClass}>
            Cart {cartCount > 0 && (
              <span className="ml-1 bg-amber-600 text-white rounded-full text-xs px-1.5 py-0.5">
                {cartCount}
              </span>
            )}
          </NavLink>
          <NavLink to="/orders" className={linkClass}>Orders</NavLink>
          <NavLink to="/query" className={linkClass}>Help</NavLink>
        </div>
      </div>
    </nav>
  );
}
