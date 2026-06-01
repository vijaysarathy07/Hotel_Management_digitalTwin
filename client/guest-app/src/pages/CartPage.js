import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function CartPage({ cart, roomId, guestId, updateQuantity, removeFromCart, clearCart }) {
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const total = cart.reduce((sum, i) => sum + i.quantity * parseFloat(i.price), 0);

  const placeOrder = async () => {
    if (!roomId || !guestId) {
      setError('Room information missing. Please scan the QR code again.');
      return;
    }
    setPlacing(true);
    setError(null);
    try {
      await axios.post('/api/orders', {
        room_id: roomId,
        guest_id: guestId,
        items: cart.map((i) => ({
          menu_item_id: i.id,
          quantity: i.quantity,
          unit_price: parseFloat(i.price),
        })),
      });
      clearCart();
      navigate('/orders');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to place order. Try again.');
    } finally {
      setPlacing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400 text-lg">Your cart is empty</p>
        <button
          onClick={() => navigate('/menu')}
          className="mt-4 text-amber-600 font-medium hover:underline"
        >
          Browse menu
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-4">Your Order</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 divide-y divide-gray-100">
        {cart.map((item) => (
          <div key={item.id} className="flex items-center gap-3 p-4">
            <div className="flex-1">
              <p className="font-medium text-gray-900">{item.name}</p>
              <p className="text-sm text-amber-700">${parseFloat(item.price).toFixed(2)} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50"
              >
                −
              </button>
              <span className="w-6 text-center font-medium">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-50"
              >
                +
              </button>
            </div>
            <button
              onClick={() => removeFromCart(item.id)}
              className="text-red-400 hover:text-red-600 ml-2 text-sm"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="mt-4 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex justify-between font-bold text-lg text-gray-900">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-600 bg-red-50 rounded-lg p-3">{error}</p>
      )}

      <button
        onClick={placeOrder}
        disabled={placing}
        className="mt-4 w-full bg-amber-600 text-white py-3 rounded-xl font-semibold text-lg hover:bg-amber-700 disabled:opacity-50 transition-colors"
      >
        {placing ? 'Placing Order...' : 'Place Order'}
      </button>
    </div>
  );
}
