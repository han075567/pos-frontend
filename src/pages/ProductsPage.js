import React, { useState, useEffect } from 'react';
import { deleteProduct } from '../services/api';
import { useStock } from '../context/StockContext';
import ProductFormModal from '../components/ProductFormModal';
import ConfirmModal from '../components/ConfirmModal';
import CustomAlert from '../components/CustomAlert';
import { FiPlus, FiEdit2, FiTrash2, FiSearch } from 'react-icons/fi';

const ProductsPage = () => {
    const { products, refreshProducts, currentStoreId } = useStock();
    const [filtered, setFiltered] = useState([]);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [alert, setAlert] = useState({ show: false, message: '', type: 'error' });
    const showAlert = (message, type = 'error') => setAlert({ show: true, message, type });

    useEffect(() => {
        setFiltered(products);
    }, [products]);

    useEffect(() => {
        const filteredItems = products.filter(p =>
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            (p.barcode && p.barcode.toLowerCase().includes(search.toLowerCase()))
        );
        setFiltered(filteredItems);
    }, [search, products]);

    const handleDelete = async () => {
        try {
            await deleteProduct(deleteTarget);
            showAlert('Product deleted successfully', 'success');
            refreshProducts(currentStoreId);
        } catch (err) {
            showAlert('Error deleting product', 'error');
        } finally {
            setDeleteTarget(null);
        }
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Product Management</h1>
                <button onClick={() => { setEditingProduct(null); setShowForm(true); }} className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2">
                    <FiPlus /> Add Product
                </button>
            </div>

            <div className="relative mb-6">
                <FiSearch className="absolute left-3 top-3 text-gray-400" />
                <input type="text" placeholder="Search by name or barcode..." className="w-full p-2 pl-10 border rounded-lg" value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            {filtered.length === 0 ? (
                <div className="bg-gray-100 p-8 rounded text-center">No products found.</div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white rounded-xl shadow">
                        <thead className="bg-gray-100">
                        <tr>
                            <th className="p-3 text-left">Image</th>
                            <th className="p-3 text-left">Name</th>
                            <th className="p-3 text-left">Price (Ks)</th>
                            <th className="p-3 text-left">Stock</th>
                            <th className="p-3 text-left">Barcode</th>
                            <th className="p-3 text-center">Actions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {filtered.map(product => (
                            <tr key={product._id} className="border-t hover:bg-gray-50">
                                <td className="p-3">
                                    {product.imageUrl ? <img src={`http://localhost:5000${product.imageUrl}`} alt={product.name} className="w-12 h-12 object-cover rounded" /> : '-'}
                                </td>
                                <td className="p-3 font-medium">{product.name}</td>
                                <td className="p-3">{product.price.toLocaleString()}</td>
                                <td className="p-3">{product.stock}</td>
                                <td className="p-3">{product.barcode || '-'}</td>
                                <td className="p-3 text-center">
                                    <button onClick={() => { setEditingProduct(product); setShowForm(true); }} className="text-blue-600 mr-3"><FiEdit2 /></button>
                                    <button onClick={() => setDeleteTarget(product._id)} className="text-red-600"><FiTrash2 /></button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showForm && (
                <ProductFormModal
                    product={editingProduct}
                    stores={[]}
                    selectedStoreId={currentStoreId}
                    onClose={() => setShowForm(false)}
                    onSuccess={() => {
                        refreshProducts(currentStoreId);
                        setShowForm(false);
                    }}
                />
            )}

            <ConfirmModal
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
                title="Delete Product"
                message="Are you sure you want to delete this product? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                confirmColor="bg-red-600"
            />

            {alert.show && <CustomAlert message={alert.message} type={alert.type} onClose={() => setAlert({ show: false, message: '', type: 'error' })} />}
        </div>
    );
};

export default ProductsPage;