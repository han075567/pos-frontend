import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { fetchProducts, createPurchase, fetchSuppliers, fetchStores } from '../services/api';
import { useStock } from '../context/StockContext';
import CustomAlert from '../components/CustomAlert';
import { FiPlus, FiTrash2 } from 'react-icons/fi';

const PurchasePage = () => {
    const { refreshProducts, currentStoreId } = useStock();
    const [products, setProducts] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [stores, setStores] = useState([]);
    const [selectedSupplierId, setSelectedSupplierId] = useState('');
    const [selectedStoreId, setSelectedStoreId] = useState('');
    const [purchaseName, setPurchaseName] = useState('');
    const [selectedItems, setSelectedItems] = useState([]);
    const [productId, setProductId] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [costPrice, setCostPrice] = useState(0);
    const [alert, setAlert] = useState({ show: false, message: '', type: 'error' });
    const showAlert = (message, type = 'error') => setAlert({ show: true, message, type });

    useEffect(() => {
        loadProducts();
        loadSuppliers();
        loadStores();
    }, []);

    const loadProducts = async () => {
        const { data } = await fetchProducts();
        setProducts(data);
    };

    const loadSuppliers = async () => {
        const { data } = await fetchSuppliers();
        setSuppliers(data);
    };

    const loadStores = async () => {
        const { data } = await fetchStores();
        setStores(data);
        if (data.length > 0) setSelectedStoreId(data[0]._id);
    };

    const addItem = () => {
        if (!productId) { showAlert('Select a product', 'error'); return; }
        if (quantity <= 0) { showAlert('Quantity > 0', 'error'); return; }
        if (costPrice <= 0) { showAlert('Cost price > 0', 'error'); return; }
        const product = products.find(p => p._id === productId);
        if (!product) return;
        setSelectedItems([...selectedItems, {
            productId: product._id,
            name: product.name,
            quantity,
            costPrice
        }]);
        setProductId('');
        setQuantity(1);
        setCostPrice(0);
    };

    const removeItem = (index) => {
        setSelectedItems(selectedItems.filter((_, i) => i !== index));
    };

    const handleSubmit = async () => {
        if (selectedItems.length === 0) { showAlert('Add at least one item', 'error'); return; }
        if (!purchaseName.trim()) { showAlert('Purchase name required', 'error'); return; }
        const totalCost = selectedItems.reduce((sum, i) => sum + i.quantity * i.costPrice, 0);
        const supplier = suppliers.find(s => s._id === selectedSupplierId)?.name || '';
        const purchaseData = {
            purchaseName: purchaseName.trim(),
            supplierId: selectedSupplierId || null,
            supplier,
            items: selectedItems,
            totalCost,
            storeId: selectedStoreId || null
        };
        try {
            await createPurchase(purchaseData);
            showAlert('Purchase recorded! Stock increased.', 'success');
            setSelectedItems([]);
            setSelectedSupplierId('');
            setPurchaseName('');
            // Refresh products for the current store (so stock updates everywhere)
            refreshProducts(currentStoreId);
            // Also refresh the product list dropdown
            loadProducts();
        } catch (err) {
            console.error(err);
            showAlert(err.response?.data?.message || 'Error recording purchase', 'error');
        }
    };

    const totalCost = selectedItems.reduce((s, i) => s + i.quantity * i.costPrice, 0);

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6">Purchase Stock</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Add Items Panel */}
                <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="bg-white rounded-xl shadow p-6">
                    <h2 className="text-xl font-semibold mb-4">Add Items</h2>
                    <select className="w-full p-2 border rounded mb-2" value={productId} onChange={e => setProductId(e.target.value)}>
                        <option value="">Select Product</option>
                        {products.map(p => <option key={p._id} value={p._id}>{p.name} (stock: {p.stock})</option>)}
                    </select>
                    <input type="number" placeholder="Quantity" className="w-full p-2 border rounded mb-2" value={quantity} onChange={e => setQuantity(Number(e.target.value))} />
                    <input type="number" placeholder="Cost Price (per unit)" className="w-full p-2 border rounded mb-2" value={costPrice} onChange={e => setCostPrice(Number(e.target.value))} />
                    <button onClick={addItem} className="bg-blue-600 text-white px-4 py-2 rounded w-full flex items-center justify-center gap-2"><FiPlus /> Add to List</button>
                </motion.div>

                {/* Summary Panel */}
                <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="bg-white rounded-xl shadow p-6">
                    <h2 className="text-xl font-semibold mb-4">Purchase Summary</h2>
                    <input type="text" placeholder="Purchase Name (e.g., PO-001, July Restock)" className="w-full p-2 border rounded mb-4" value={purchaseName} onChange={e => setPurchaseName(e.target.value)} required />
                    <select className="w-full p-2 border rounded mb-4" value={selectedStoreId} onChange={e => setSelectedStoreId(e.target.value)}>
                        <option value="">Select Store (optional)</option>
                        {stores.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                    </select>
                    <select className="w-full p-2 border rounded mb-4" value={selectedSupplierId} onChange={e => setSelectedSupplierId(e.target.value)}>
                        <option value="">Select Supplier (optional)</option>
                        {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                    </select>

                    <h3 className="font-semibold mb-2">Items</h3>
                    <div className="max-h-60 overflow-auto border rounded mb-4">
                        {selectedItems.length === 0 ? (
                            <p className="text-gray-500 p-2">No items added.</p>
                        ) : (
                            <table className="w-full text-sm">
                                <thead className="bg-gray-100">
                                <tr><th className="p-2">Product</th><th className="p-2">Qty</th><th className="p-2">Cost</th><th className="p-2">Total</th><th className="p-2"></th></tr>
                                </thead>
                                <tbody>
                                {selectedItems.map((item, idx) => (
                                    <tr key={idx} className="border-b">
                                        <td className="p-2">{item.name}</td>
                                        <td className="p-2">{item.quantity}</td>
                                        <td className="p-2">{item.costPrice.toLocaleString()} Ks</td>
                                        <td className="p-2">{(item.quantity * item.costPrice).toLocaleString()} Ks</td>
                                        <td className="p-2"><button onClick={() => removeItem(idx)} className="text-red-500"><FiTrash2 /></button></td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                    <p className="text-lg font-bold">Total Cost: {totalCost.toLocaleString()} Ks</p>
                    <button onClick={handleSubmit} className="mt-4 bg-green-600 text-white px-4 py-2 rounded w-full">Confirm Purchase</button>
                </motion.div>
            </div>
            {alert.show && <CustomAlert message={alert.message} type={alert.type} onClose={() => setAlert({ show: false, message: '', type: 'error' })} />}
        </div>
    );
};

export default PurchasePage;