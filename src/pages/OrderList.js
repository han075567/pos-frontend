import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchOrders } from '../services/api';
import ConfirmModal from '../components/ConfirmModal';
import CustomAlert from '../components/CustomAlert';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const OrderList = () => {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cancelTarget, setCancelTarget] = useState(null);
    const [completeTarget, setCompleteTarget] = useState(null);
    const [alert, setAlert] = useState({ show: false, message: '', type: 'error' });
    const showAlert = (message, type = 'error') => setAlert({ show: true, message, type });

    useEffect(() => { loadOrders(); }, []);

    const loadOrders = async () => {
        try {
            const { data } = await fetchOrders();
            setOrders(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/orders/${cancelTarget}/cancel`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showAlert('Order cancelled and stock restored', 'success');
            loadOrders();
        } catch (err) {
            showAlert(err.response?.data?.message || 'Error cancelling order', 'error');
        } finally {
            setCancelTarget(null);
        }
    };

    const handleComplete = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/orders/${completeTarget}/complete`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showAlert('Order marked as completed', 'success');
            loadOrders();
        } catch (err) {
            showAlert(err.response?.data?.message || 'Error completing order', 'error');
        } finally {
            setCompleteTarget(null);
        }
    };

    if (loading) return <div className="p-8">Loading orders...</div>;

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6">Order History</h1>
            {orders.length === 0 && <p>No orders found.</p>}
            <div className="space-y-4">
                {orders.map(order => (
                    <motion.div
                        key={order._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`bg-white rounded-xl shadow p-4 border ${
                            order.status === 'cancelled' ? 'border-red-300 bg-red-50' :
                                order.status === 'completed' ? 'border-green-300 bg-green-50' : 'border-yellow-300 bg-yellow-50'
                        }`}
                    >
                        <div className="flex justify-between items-start flex-wrap gap-2">
                            <div>
                                <p className="text-sm text-gray-500">Order #{order._id.slice(-6)}</p>
                                <p className="text-sm">{new Date(order.createdAt).toLocaleString()}</p>
                                <p className="text-sm">Customer: {order.customerId?.name || 'Walk-in'}</p>
                                <p className="text-sm">Payment: {order.paymentMethod}</p>
                                <p className="text-sm">Status: <span className="font-semibold">{order.status.toUpperCase()}</span></p>
                                <p className="text-sm">Estimated Delivery: {order.estimatedDeliveryDate ? new Date(order.estimatedDeliveryDate).toDateString() : 'Not set'}</p>
                                <ul className="mt-2 space-y-1 text-sm">
                                    {order.items.map((item, i) => (
                                        <li key={i}>{item.name} x {item.quantity} = {(item.price * item.quantity).toLocaleString()} Ks</li>
                                    ))}
                                </ul>
                            </div>
                            <div className="text-right">
                                <p className="text-xl font-bold text-green-600">{order.totalAmount.toLocaleString()} Ks</p>
                                <div className="flex gap-2 mt-2">
                                    {order.status === 'pending' && (
                                        <>
                                            <button
                                                onClick={() => setCancelTarget(order._id)}
                                                className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                                            >
                                                Cancel Order
                                            </button>
                                            {user?.role === 'admin' && (
                                                <button
                                                    onClick={() => setCompleteTarget(order._id)}
                                                    className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                                                >
                                                    Mark Complete
                                                </button>
                                            )}
                                        </>
                                    )}
                                    {order.status === 'completed' && (
                                        <span className="text-green-600 text-sm">✓ Completed</span>
                                    )}
                                    {order.status === 'cancelled' && (
                                        <span className="text-red-600 text-sm">✗ Cancelled</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <ConfirmModal
                isOpen={!!cancelTarget}
                onClose={() => setCancelTarget(null)}
                onConfirm={handleCancel}
                title="Cancel Order"
                message="Are you sure you want to cancel this order? Stock will be restored."
                confirmText="Yes, Cancel"
                cancelText="No"
                confirmColor="bg-red-600"
            />
            <ConfirmModal
                isOpen={!!completeTarget}
                onClose={() => setCompleteTarget(null)}
                onConfirm={handleComplete}
                title="Complete Order"
                message="Mark this order as completed? This action cannot be undone."
                confirmText="Yes, Complete"
                cancelText="No"
                confirmColor="bg-blue-600"
            />
            {alert.show && <CustomAlert message={alert.message} type={alert.type} onClose={() => setAlert({ show: false, message: '', type: 'error' })} />}
        </div>
    );
};

export default OrderList;