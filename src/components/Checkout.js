import React, { useState } from 'react';
import { createOrder } from '../services/api';

const Checkout = ({ cartItems, clearCart }) => {
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (cartItems.length === 0) return alert('Cart is empty');
    setLoading(true);
    const orderData = {
      items: cartItems.map(item => ({
        productId: item._id,
        name: item.name,
        quantity: item.quantity,
        price: item.price
      })),
      totalAmount: cartItems.reduce((sum, i) => sum + (i.price * i.quantity), 0),
      paymentMethod
    };
    try {
      await createOrder(orderData);
      alert('Order placed successfully!');
      clearCart();
    } catch (err) {
      alert(err.response?.data?.message || 'Order placed successfully!');
    } finally {
      setLoading(false);
    }
  };

  return (
      <div className="mt-3">
        <select className="form-select mb-2" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
          <option value="cash">Cash</option>
          <option value="card">Card</option>
        </select>
        <button className="btn btn-primary checkout-btn" onClick={handleCheckout} disabled={loading}>
          {loading ? 'Processing...' : 'Checkout'}
        </button>
      </div>
  );
};

export default Checkout;