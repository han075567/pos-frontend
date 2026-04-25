import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchDeliveries, createDelivery, fetchOrders } from '../services/api';
import CustomAlert from '../components/CustomAlert';

const DeliveriesPage = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ orderId: '', address: '', estimatedDate: '' });
  const [alert, setAlert] = useState({ show: false, message: '', type: 'error' });
  const showAlert = (message, type = 'error') => setAlert({ show: true, message, type });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [delRes, ordRes] = await Promise.all([fetchDeliveries(), fetchOrders()]);
    setDeliveries(delRes.data);
    setOrders(ordRes.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createDelivery(form);
      showAlert('Delivery created', 'success');
      setShowForm(false);
      setForm({ orderId: '', address: '', estimatedDate: '' });
      loadData();
    } catch (err) {
      showAlert('Error creating delivery', 'error');
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Deliveries</h1>
        <button onClick={() => setShowForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded">+ New Delivery</button>
      </div>
      <div className="grid gap-4">
        {deliveries.map(d => (
          <motion.div key={d._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-xl shadow p-4 border">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold">Order #{d.orderId?._id?.slice(-6)}</p>
                <p className="text-sm">Address: {d.address}</p>
                <p className="text-sm">Estimated: {d.estimatedDate ? new Date(d.estimatedDate).toDateString() : 'Not set'}</p>
                <p className="text-sm">Status: <span className={`font-bold ${d.status === 'delivered' ? 'text-green-600' : 'text-yellow-600'}`}>{d.status}</span></p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4">New Delivery</h2>
            <form onSubmit={handleSubmit}>
              <select className="w-full p-2 border rounded mb-2" value={form.orderId} onChange={e => setForm({...form, orderId: e.target.value})} required>
                <option value="">Select Order</option>
                {orders.map(order => <option key={order._id} value={order._id}>Order #{order._id.slice(-6)}</option>)}
              </select>
              <input type="text" placeholder="Address" className="w-full p-2 border rounded mb-2" value={form.address} onChange={e => setForm({...form, address: e.target.value})} required />
              <input type="date" className="w-full p-2 border rounded mb-2" value={form.estimatedDate} onChange={e => setForm({...form, estimatedDate: e.target.value})} />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-300 py-2 rounded">Cancel</button>
                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {alert.show && <CustomAlert message={alert.message} type={alert.type} onClose={() => setAlert({ show: false, message: '', type: 'error' })} />}
    </div>
  );
};

export default DeliveriesPage;