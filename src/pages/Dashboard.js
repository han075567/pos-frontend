import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useStock } from '../context/StockContext';
import { fetchOrders } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FaBox, FaShoppingCart, FaExclamationTriangle, FaMoneyBillWave } from 'react-icons/fa';

const Dashboard = () => {
    const { products, refreshProducts } = useStock();
    const { socket } = useSocket();
    const [orders, setOrders] = useState([]);
    const [salesData, setSalesData] = useState([]);
    const [topProducts, setTopProducts] = useState([]);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const [lowStockCount, setLowStockCount] = useState(0);
    const [lowStockProducts, setLowStockProducts] = useState([]);

    const getThreshold = (product) => (product.alertThreshold !== undefined ? product.alertThreshold : 5);

    const updateLowStock = useCallback(() => {
        if (!products || products.length === 0) {
            setLowStockCount(0);
            setLowStockProducts([]);
            return;
        }
        const low = products.filter(p => p.stock < getThreshold(p));
        setLowStockCount(low.length);
        setLowStockProducts(low);
    }, [products]);

    const loadOrders = useCallback(async () => {
        try {
            const { data } = await fetchOrders();
            setOrders(data);
            const last7Days = [...Array(7)].map((_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - i);
                return d.toISOString().split('T')[0];
            }).reverse();
            const sales = last7Days.map(date => ({
                date,
                sales: data.filter(o => o.createdAt?.split('T')[0] === date).reduce((sum, o) => sum + o.totalAmount, 0)
            }));
            setSalesData(sales);
            const productSales = {};
            data.forEach(order => {
                order.items.forEach(item => {
                    if (!productSales[item.name]) productSales[item.name] = { quantity: 0, revenue: 0 };
                    productSales[item.name].quantity += item.quantity;
                    productSales[item.name].revenue += item.price * item.quantity;
                });
            });
            const top = Object.entries(productSales).map(([name, d]) => ({ name, ...d })).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
            setTopProducts(top);
            setTotalRevenue(data.reduce((sum, o) => sum + o.totalAmount, 0));
        } catch (err) {
            console.error(err);
        }
    }, []);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    useEffect(() => {
        updateLowStock();
    }, [products, updateLowStock]);

    // WebSocket real‑time updates
    useEffect(() => {
        if (!socket) return;
        const handleStockUpdate = () => {
            refreshProducts();
            loadOrders();
        };
        socket.on('stockUpdated', handleStockUpdate);
        return () => socket.off('stockUpdated', handleStockUpdate);
    }, [socket, refreshProducts, loadOrders]);

    // Fallback refresh every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            refreshProducts();
        }, 30000);
        return () => clearInterval(interval);
    }, [refreshProducts]);

    const stats = [
        { title: 'Revenue', value: totalRevenue.toLocaleString() + ' Ks', icon: FaMoneyBillWave, color: 'bg-green-500' },
        { title: 'Products', value: products.length, icon: FaBox, color: 'bg-blue-500' },
        { title: 'Orders', value: orders.length, icon: FaShoppingCart, color: 'bg-purple-500' },
        { title: 'Low Stock', value: lowStockCount, icon: FaExclamationTriangle, color: 'bg-red-500' },
    ];

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className={`${stat.color} rounded-2xl shadow-lg p-6 text-white`}>
                        <div className="flex justify-between items-center">
                            <div><p className="text-sm opacity-90">{stat.title}</p><p className="text-2xl font-bold">{stat.value}</p></div>
                            <stat.icon className="text-4xl opacity-80" />
                        </div>
                    </motion.div>
                ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-white rounded-xl shadow p-4">
                    <h2 className="text-xl font-semibold mb-4">Last 7 Days Sales</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={salesData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line type="monotone" dataKey="sales" stroke="#8884d8" name="Sales (Ks)" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                <div className="bg-white rounded-xl shadow p-4">
                    <h2 className="text-xl font-semibold mb-4">Top 5 Products</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={topProducts}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="quantity" fill="#82ca9d" name="Quantity Sold" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            {lowStockProducts.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8">
                    <h3 className="text-red-700 font-bold flex items-center gap-2"><FaExclamationTriangle /> Low Stock Alert</h3>
                    <ul className="mt-2 space-y-1">
                        {lowStockProducts.map(p => (
                            <li key={p._id}>{p.name} – only {p.stock} left (threshold {getThreshold(p)})</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default Dashboard;