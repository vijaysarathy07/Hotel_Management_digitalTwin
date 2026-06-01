import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MenuPage from './pages/MenuPage';
import CartPage from './pages/CartPage';
import OrdersPage from './pages/OrdersPage';
import QueryPage from './pages/QueryPage';
import RoomSelectPage from './pages/RoomSelectPage';
import NavBar from './components/NavBar';

export default function App() {
  const [cart, setCart] = useState([]);

  // Read from URL first (QR code), fall back to session state (room selector)
  const params = new URLSearchParams(window.location.search);
  const [roomId, setRoomId]     = useState(params.get('roomId') || '');
  const [guestId, setGuestId]   = useState(params.get('guestId') || '');
  const [roomNumber, setRoomNumber] = useState(params.get('room') || '');

  const handleEnter = (rid, gid, rnum) => {
    setRoomId(rid);
    setGuestId(gid);
    setRoomNumber(rnum);
  };

  // Show room selector if no room chosen yet
  if (!roomId) {
    return <RoomSelectPage onEnter={handleEnter} />;
  }

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (itemId) => setCart((prev) => prev.filter((i) => i.id !== itemId));

  const updateQuantity = (itemId, qty) => {
    if (qty <= 0) return removeFromCart(itemId);
    setCart((prev) => prev.map((i) => i.id === itemId ? { ...i, quantity: qty } : i));
  };

  const clearCart = () => setCart([]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50">
        <NavBar
          cartCount={cart.reduce((s, i) => s + i.quantity, 0)}
          roomNumber={roomNumber}
          onChangeRoom={() => { setRoomId(''); setGuestId(''); setCart([]); }}
        />
        <main className="max-w-2xl mx-auto px-4 py-6">
          <Routes>
            <Route path="/" element={<Navigate to="/menu" replace />} />
            <Route path="/menu" element={<MenuPage addToCart={addToCart} />} />
            <Route
              path="/cart"
              element={
                <CartPage
                  cart={cart}
                  roomId={roomId}
                  guestId={guestId}
                  updateQuantity={updateQuantity}
                  removeFromCart={removeFromCart}
                  clearCart={clearCart}
                />
              }
            />
            <Route path="/orders" element={<OrdersPage roomId={roomId} />} />
            <Route path="/query" element={<QueryPage roomId={roomId} guestId={guestId} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
