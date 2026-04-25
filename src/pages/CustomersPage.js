import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchCustomers, createCustomer, updateCustomer, deleteCustomer } from '../services/api';
import ConfirmModal from '../components/ConfirmModal';
import CustomAlert from '../components/CustomAlert';

const CustomersPage = () => {
    const [customers, setCustomers] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' });
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [alert, setAlert] = useState({ show: false, message: '', type: 'error' });
    const showAlert = (message, type = 'error') => setAlert({ show: true, message, type });

    useEffect(() => { loadCustomers(); }, []);

    const loadCustomers = async () => {
        const { data } = await fetchCustomers();
        setCustomers(data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editing) {
                await updateCustomer(editing._id, form);
                showAlert('Customer updated successfully', 'success');
            } else {
                await createCustomer(form);
                showAlert('Customer created successfully', 'success');
            }
            setShowForm(false);
            setEditing(null);
            setForm({ name: '', email: '', phone: '', address: '' });
            loadCustomers();
        } catch (err) {
            showAlert('Error saving customer', 'error');
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteCustomer(id);
            showAlert('Customer deleted successfully', 'success');
            loadCustomers();
        } catch (err) {
            showAlert('Error deleting customer', 'error');
        } finally {
            setDeleteTarget(null);
        }
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Customers</h1>
                <button onClick={() => { setEditing(null); setForm({ name: '', email: '', phone: '', address: '' }); setShowForm(true); }} className="bg-blue-600 text-white px-4 py-2 rounded">+ Add Customer</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {customers.map((cust, i) => (
                    <motion.div key={cust._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white rounded-xl shadow p-4 border">
                        <h3 className="font-bold text-lg">{cust.name}</h3>
                        {cust.email && <p className="text-sm text-gray-600">{cust.email}</p>}
                        {cust.phone && <p className="text-sm">{cust.phone}</p>}
                        {cust.address && <p className="text-sm">{cust.address}</p>}
                        <p className="text-sm text-blue-600 mt-1">Total Spent: {cust.totalSpent?.toLocaleString()} Ks</p>
                        <div className="mt-2 pt-2 border-t">
                            <p className="text-sm font-semibold text-green-600">Available Points: {cust.points || 0}</p>
                            <p className="text-xs text-gray-500">Lifetime earned: {cust.pointsEarnedTotal || 0} | Redeemed: {cust.pointsRedeemedTotal || 0}</p>
                        </div>
                        <div className="flex gap-2 mt-3">
                            <button onClick={() => { setEditing(cust); setForm(cust); setShowForm(true); }} className="text-blue-600">Edit</button>
                            <button onClick={() => setDeleteTarget(cust._id)} className="text-red-600">Delete</button>
                        </div>
                    </motion.div>
                ))}
            </div>

 
            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md">
                        <h2 className="text-2xl font-bold mb-4">{editing ? 'Edit Customer' : 'Add Customer'}</h2>
                        <form onSubmit={handleSubmit}>
                            <input type="text" placeholder="Name" className="w-full p-2 border rounded mb-2" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                            <input type="email" placeholder="Email" className="w-full p-2 border rounded mb-2" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                            <input type="text" placeholder="Phone" className="w-full p-2 border rounded mb-2" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                            <input type="text" placeholder="Address" className="w-full p-2 border rounded mb-2" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
                            <div className="flex gap-2">
                                <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-300 py-2 rounded">Cancel</button>
                                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

 
            <ConfirmModal
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => handleDelete(deleteTarget)}
                title="Delete Customer"
                message="Are you sure you want to delete this customer? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                confirmColor="bg-red-600"
            />

 
            {alert.show && (
                <CustomAlert
                    message={alert.message}
                    type={alert.type}
                    onClose={() => setAlert({ show: false, message: '', type: 'error' })}
                />
            )}
        </div>
    );
};

export default CustomersPage;