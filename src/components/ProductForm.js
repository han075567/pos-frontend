import React, { useState, useEffect } from 'react';
import { createProduct, updateProduct } from '../services/api';

const ProductForm = ({ productToEdit, onClose, onSuccess }) => {
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [stock, setStock] = useState('');
    const [category, setCategory] = useState('General');
    const [imageUrl, setImageUrl] = useState('');

    useEffect(() => {
        if (productToEdit) {
            setName(productToEdit.name);
            setPrice(productToEdit.price);
            setStock(productToEdit.stock);
            setCategory(productToEdit.category || 'General');
            setImageUrl(productToEdit.imageUrl || '');
        } else {
            resetForm();
        }
    }, [productToEdit]);

    const resetForm = () => {
        setName('');
        setPrice('');
        setStock('');
        setCategory('General');
        setImageUrl('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const productData = {
            name,
            price: Number(price),
            stock: Number(stock),
            category,
            imageUrl
        };
        try {
            if (productToEdit) {
                await updateProduct(productToEdit._id, productData);
                alert('Product updated successfully');
            } else {
                await createProduct(productData);
                alert('Product created successfully');
            }
            onSuccess();
            onClose();
        } catch (err) {
            alert('Error saving product');
        }
    };

    return (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">{productToEdit ? 'Edit Product' : 'Add New Product'}</h5>
                        <button type="button" className="btn-close" onClick={onClose}></button>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="modal-body">
                            <div className="mb-3">
                                <label className="form-label">Name</label>
                                <input type="text" className="form-control" value={name} onChange={e => setName(e.target.value)} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Price (Ks)</label>
                                <input type="number" className="form-control" value={price} onChange={e => setPrice(e.target.value)} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Stock</label>
                                <input type="number" className="form-control" value={stock} onChange={e => setStock(e.target.value)} required />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Category</label>
                                <input type="text" className="form-control" value={category} onChange={e => setCategory(e.target.value)} />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">Image URL (optional)</label>
                                <input type="text" className="form-control" value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                            <button type="submit" className="btn btn-primary">Save</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ProductForm;