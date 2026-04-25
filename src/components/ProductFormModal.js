import React, { useState, useEffect } from 'react';
import { createProductWithImage, updateProductWithImage } from '../services/api';
import CustomAlert from './CustomAlert';

const ProductFormModal = ({ product, stores, selectedStoreId, onClose, onSuccess }) => {
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [stock, setStock] = useState('');
    const [category, setCategory] = useState('');
    const [barcode, setBarcode] = useState('');
    const [storeId, setStoreId] = useState('');
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState('');
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ show: false, message: '', type: 'error' });
    const showAlert = (message, type = 'error') => setAlert({ show: true, message, type });

    useEffect(() => {
        if (product) {
            setName(product.name);
            setPrice(product.price);
            setStock(product.stock);
            setCategory(product.category || '');
            setBarcode(product.barcode || '');
            setStoreId(product.storeId || selectedStoreId || (stores[0]?._id || ''));
            if (product.imageUrl) setPreview(`http://localhost:5000${product.imageUrl}`);
        } else {
            setStoreId(selectedStoreId || (stores[0]?._id || ''));
            setBarcode('');
        }
    }, [product, stores, selectedStoreId]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!storeId) {
            showAlert('Please select a store', 'error');
            return;
        }
        setLoading(true);
        const formData = new FormData();
        formData.append('name', name);
        formData.append('price', price);
        formData.append('stock', stock);
        if (category) formData.append('category', category);
        // Send barcode only if not empty; if empty, send empty string (backend will set to undefined)
        formData.append('barcode', barcode.trim() || '');
        formData.append('storeId', storeId);
        if (image) formData.append('image', image);

        try {
            if (product) {
                await updateProductWithImage(product._id, formData);
                showAlert('Product updated successfully', 'success');
            } else {
                await createProductWithImage(formData);
                showAlert('Product created successfully', 'success');
            }
            onSuccess();
            onClose();
        } catch (err) {
            showAlert('Error saving product', 'error');
        } finally {
            setLoading(false);
        }
    };

    const generateRandomBarcode = () => {
        const newBarcode = 'BAR' + Date.now().toString().slice(-10) + Math.floor(Math.random() * 1000);
        setBarcode(newBarcode);
    };

    const clearBarcode = () => setBarcode('');

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-4">{product ? 'Edit Product' : 'Add Product'}</h2>
                <form onSubmit={handleSubmit}>
                    <input type="text" placeholder="Name *" className="w-full p-2 border rounded mb-2" value={name} onChange={e => setName(e.target.value)} required />
                    <input type="number" placeholder="Price *" className="w-full p-2 border rounded mb-2" value={price} onChange={e => setPrice(e.target.value)} required />
                    <input type="number" placeholder="Stock *" className="w-full p-2 border rounded mb-2" value={stock} onChange={e => setStock(e.target.value)} required />
                    <input type="text" placeholder="Category (optional)" className="w-full p-2 border rounded mb-2" value={category} onChange={e => setCategory(e.target.value)} />

                    <div className="flex gap-2 mb-2">
                        <input type="text" placeholder="Barcode (optional)" className="flex-1 p-2 border rounded" value={barcode} onChange={e => setBarcode(e.target.value)} />
                        <button type="button" onClick={generateRandomBarcode} className="bg-gray-600 text-white px-3 rounded">Generate</button>
                        <button type="button" onClick={clearBarcode} className="bg-red-500 text-white px-3 rounded">Clear</button>
                    </div>

                    {stores && stores.length > 0 && (
                        <select className="w-full p-2 border rounded mb-2" value={storeId} onChange={e => setStoreId(e.target.value)} required>
                            <option value="">Select Store</option>
                            {stores.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                        </select>
                    )}

                    <div className="mb-3">
                        <label className="block text-sm font-medium mb-1">Product Image</label>
                        <input type="file" accept="image/*" onChange={handleImageChange} className="w-full" />
                        {preview && (
                            <div className="mt-2 relative inline-block">
                                <img src={preview} alt="Preview" className="w-32 h-32 object-cover rounded border" />
                                <button type="button" onClick={() => { setImage(null); setPreview(''); }} className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs">✕</button>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-2 mt-4">
                        <button type="button" onClick={onClose} className="flex-1 bg-gray-300 py-2 rounded">Cancel</button>
                        <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white py-2 rounded">{loading ? 'Saving...' : 'Save'}</button>
                    </div>
                </form>
            </div>
            {alert.show && <CustomAlert message={alert.message} type={alert.type} onClose={() => setAlert({ show: false, message: '', type: 'error' })} />}
        </div>
    );
};

export default ProductFormModal;