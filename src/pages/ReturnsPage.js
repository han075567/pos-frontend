import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchReturns, createReturn, fetchOrders } from '../services/api';
import CustomAlert from '../components/CustomAlert';

const ReturnsPage = () => {
  const [returns, setReturns] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: 'error' });
  const showAlert = (message, type = 'error') => setAlert({ show: true, message, type });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [retRes, ordRes] = await Promise.all([fetchReturns(), fetchOrders()]);
    setReturns(retRes.data);
    setOrders(ordRes.data);
  };

  const handleOrderSelect = (orderId) => {
    const order = orders.find(o => o._id === orderId);
    setSelectedOrder(order);
    setSelectedItems(order.items.map(item => ({
      productId: item.productId?._id || item.productId,
      name: item.name,
      quantity: 0,
      price: item.price,
      refundAmount: 0
    })));
  };

  const updateItemQty = (index, qty) => {
    const updated = [...selectedItems];
    const maxQty = selectedOrder.items[index].quantity;
    updated[index].quantity = Math.min(qty, maxQty);
    updated[index].refundAmount = updated[index].quantity * updated[index].price;
    setSelectedItems(updated);
  };

  const handleSubmit = async () => {
    const validItems = selectedItems.filter(i => i.quantity > 0);
    if (validItems.length === 0) {
      showAlert('Select at least one item to return', 'error');
      return;
    }
    setLoading(true);
    try {
      await createReturn({
        orderId: selectedOrder._id,
        customerId: selectedOrder.customerId?._id || null,
        items: validItems,
        reason
      });
      showAlert('Return processed – stock restored', 'success');
      setShowForm(false);
      setSelectedOrder(null);
      setSelectedItems([]);
      setReason('');
      loadData();
    } catch (err) {
      showAlert(err.response?.data?.message || 'Error processing return', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Returns & Refunds</h1>
        <button onClick={() => setShowForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded">+ New Return</button>
      </div>

      <div className="grid gap-4">
        {returns.map(ret => (
          <motion.div key={ret._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-xl shadow p-4 border">
            <div className="flex justify-between">
              <div>
                <p className="font-semibold">Return for Order #{ret.orderId?._id?.slice(-6)}</p>
                <p className="text-sm">Date: {new Date(ret.returnedAt).toLocaleString()}</p>
                <p className="text-sm">Reason: {ret.reason || 'N/A'}</p>
                <ul className="mt-2 text-sm">
                  {ret.items.map((item, i) => <li key={i}>{item.name} x{item.quantity} refund {item.refundAmount} Ks</li>)}
                </ul>
              </div>
              <div className="text-right">
                <p className="text-red-600 font-bold">{ret.totalRefund.toLocaleString()} Ks refunded</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-auto">
            <h2 className="text-2xl font-bold mb-4">Process Return</h2>
            <select className="w-full p-2 border rounded mb-4" onChange={e => handleOrderSelect(e.target.value)}>
              <option value="">Select Order</option>
              {orders.filter(o => o.status === 'completed').map(order => (
                <option key={order._id} value={order._id}>Order #{order._id.slice(-6)} - {order.totalAmount} Ks</option>
              ))}
            </select>
            {selectedOrder && (
              <>
                <h3 className="font-semibold mb-2">Items</h3>
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 border-b py-2">
                    <span className="flex-1">{item.name}</span>
                    <span>Max: {item.quantity}</span>
                    <input type="number" min="0" max={item.quantity} value={selectedItems[idx]?.quantity || 0} onChange={e => updateItemQty(idx, parseInt(e.target.value) || 0)} className="w-20 p-1 border rounded" />
                    <span>Refund: {(selectedItems[idx]?.refundAmount || 0).toLocaleString()} Ks</span>
                  </div>
                ))}
                <textarea placeholder="Reason for return (optional)" className="w-full p-2 border rounded mt-4" rows="2" value={reason} onChange={e => setReason(e.target.value)} />
                <div className="flex gap-2 mt-4">
                  <button onClick={() => setShowForm(false)} className="flex-1 bg-gray-300 py-2 rounded">Cancel</button>
                  <button onClick={handleSubmit} disabled={loading} className="flex-1 bg-red-600 text-white py-2 rounded">{loading ? 'Processing...' : 'Confirm Return & Refund'}</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {alert.show && <CustomAlert message={alert.message} type={alert.type} onClose={() => setAlert({ show: false, message: '', type: 'error' })} />}
    </div>
  );
};

export default ReturnsPage;