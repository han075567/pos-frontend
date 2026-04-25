import React, { useState, useEffect } from 'react';
import { fetchOrders } from '../services/api';

const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadOrders();
    }, []);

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

    if (loading) return <div className="container mt-4">Loading orders...</div>;

    return (
        <div className="container mt-4">
            <h2>Order History</h2>
            {orders.length === 0 && <p>No orders yet.</p>}
            {orders.map(order => (
                <div key={order._id} className="card mb-3">
                    <div className="card-body">
                        <h5>Order #{order._id.slice(-6)}</h5>
                        <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
                        <p>Total: {order.totalAmount.toLocaleString()} Ks</p>
                        <p>Payment: {order.paymentMethod}</p>
                        <p>Status: {order.status}</p>
                        <ul>
                            {order.items.map((item, idx) => (
                                <li key={idx}>
                                    {item.name} x {item.quantity} = {(item.price * item.quantity).toLocaleString()} Ks
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default OrderHistory;