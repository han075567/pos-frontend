import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { fetchLowStockProducts } from '../services/api';
import { FaExclamationTriangle, FaEnvelope } from 'react-icons/fa';
import CustomAlert from '../components/CustomAlert';

const StockAlertsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [alert, setAlert] = useState({ show: false, message: '', type: 'error' });
  const showAlert = (message, type = 'error') => setAlert({ show: true, message, type });

  const loadAlerts = useCallback(async () => {
    try {
      const { data } = await fetchLowStockProducts();
      setProducts(data);
    } catch (err) {
      console.error(err);
      showAlert('Failed to load stock alerts', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const sendAlertEmail = async () => {
    setSending(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/email/low-stock-alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      showAlert(data.message || 'Alert email sent', 'success');
    } catch (err) {
      console.error(err);
      showAlert('Failed to send email', 'error');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading...</div>;

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2"><FaExclamationTriangle className="text-red-500" /> Low Stock Alerts</h1>
        <button onClick={sendAlertEmail} disabled={sending || products.length === 0} className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 disabled:opacity-50">
          <FaEnvelope /> {sending ? 'Sending...' : 'Send Alert Email'}
        </button>
      </div>
      {products.length === 0 ? (
        <div className="bg-green-100 text-green-700 p-4 rounded">All products have sufficient stock.</div>
      ) : (
        <div className="grid gap-4">
          {products.map(p => (
            <motion.div key={p._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-xl shadow p-4 border-l-4 border-red-500">
              <div className="flex justify-between">
                <div>
                  <h3 className="font-bold text-lg">{p.name}</h3>
                  <p>Stock: <span className="font-bold text-red-600">{p.stock}</span> (threshold {p.alertThreshold})</p>
                  <p className="text-blue-600">Suggested reorder: {p.suggestedOrder} units</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      {alert.show && <CustomAlert message={alert.message} type={alert.type} onClose={() => setAlert({ show: false, message: '', type: 'error' })} />}
    </div>
  );
};

export default StockAlertsPage;