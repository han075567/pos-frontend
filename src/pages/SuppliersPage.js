import React, { useState, useEffect } from 'react';
import { fetchSuppliers, createSupplier, updateSupplier, deleteSupplier } from '../services/api';
import ConfirmModal from '../components/ConfirmModal';
import CustomAlert from '../components/CustomAlert';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';

const SuppliersPage = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: '', contactPerson: '', phone: '', email: '', address: '' });
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [alert, setAlert] = useState({ show: false, message: '', type: 'error' });
    const showAlert = (message, type = 'error') => setAlert({ show: true, message, type });

    useEffect(() => { loadSuppliers(); }, []);

    useEffect(() => {
        const filteredItems = suppliers.filter(s =>
            s.name.toLowerCase().includes(search.toLowerCase()) ||
            (s.contactPerson && s.contactPerson.toLowerCase().includes(search.toLowerCase())) ||
            (s.phone && s.phone.includes(search))
        );
        setFiltered(filteredItems);
    }, [search, suppliers]);

    const loadSuppliers = async () => {
        const { data } = await fetchSuppliers();
        setSuppliers(data);
        setFiltered(data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name) return showAlert('Supplier name required', 'error');
        try {
            if (editing) {
                await updateSupplier(editing._id, form);
                showAlert('Supplier updated', 'success');
            } else {
                await createSupplier(form);
                showAlert('Supplier added', 'success');
            }
            setShowForm(false);
            setEditing(null);
            setForm({ name: '', contactPerson: '', phone: '', email: '', address: '' });
            loadSuppliers();
        } catch (err) {
            showAlert('Error saving supplier', 'error');
        }
    };

    const handleDelete = async () => {
        try {
            await deleteSupplier(deleteTarget);
            showAlert('Supplier deleted', 'success');
            loadSuppliers();
        } catch (err) {
            showAlert('Error deleting supplier', 'error');
        } finally {
            setDeleteTarget(null);
        }
    };

    return (
        <div className="p-4 md:p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h1 className="text-2xl md:text-3xl font-bold">Suppliers</h1>
                <button onClick={() => { setEditing(null); setForm({ name: '', contactPerson: '', phone: '', email: '', address: '' }); setShowForm(true); }} className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2"><FiPlus /> Add Supplier</button>
            </div>

            <div className="relative mb-6">
                <FiSearch className="absolute left-3 top-3 text-gray-400" />
                <input type="text" placeholder="Search by name, contact person or phone..." className="w-full p-2 pl-10 border rounded-lg" value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            {filtered.length === 0 ? (
                <div className="bg-gray-100 p-8 rounded text-center">No suppliers found.</div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white rounded-xl shadow">
                        <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3 text-left">Name</th>
                            <th className="p-3 text-left">Contact Person</th>
                            <th className="p-3 text-left">Phone</th>
                            <th className="p-3 text-left">Email</th>
                            <th className="p-3 text-center">Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filtered.map(sup => (
                            <tr key={sup._id} className="border-t hover:bg-gray-50">
                                <td className="p-3 font-medium">{sup.name}</td>
                                <td className="p-3">{sup.contactPerson || '-'}</td>
                                <td className="p-3">{sup.phone || '-'}</td>
                                <td className="p-3">{sup.email || '-'}</td>
                                <td className="p-3 text-center">
                                    <button onClick={() => { setEditing(sup); setForm(sup); setShowForm(true); }} className="text-blue-600 mr-3"><FiEdit2 /></button>
                                    <button onClick={() => setDeleteTarget(sup._id)} className="text-red-600"><FiTrash2 /></button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">{editing ? 'Edit Supplier' : 'Add Supplier'}</h2>
                        <form onSubmit={handleSubmit}>
                            <input type="text" placeholder="Name *" className="w-full p-2 border rounded mb-2" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
                            <input type="text" placeholder="Contact Person" className="w-full p-2 border rounded mb-2" value={form.contactPerson} onChange={e => setForm({...form, contactPerson: e.target.value})} />
                            <input type="text" placeholder="Phone" className="w-full p-2 border rounded mb-2" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                            <input type="email" placeholder="Email" className="w-full p-2 border rounded mb-2" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                            <input type="text" placeholder="Address" className="w-full p-2 border rounded mb-2" value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
                            <div className="flex gap-2 mt-4">
                                <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-300 py-2 rounded">Cancel</button>
                                <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded">Save</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <ConfirmModal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Supplier" message="Are you sure? This action cannot be undone." confirmText="Delete" cancelText="Cancel" confirmColor="bg-red-600" />
            {alert.show && <CustomAlert message={alert.message} type={alert.type} onClose={() => setAlert({ show: false, message: '', type: 'error' })} />}
        </div>
    );
};

export default SuppliersPage;