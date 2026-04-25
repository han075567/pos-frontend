import React, { useState } from 'react';
import { createProduct } from '../services/api';

const AddProduct = ({ onProductAdded }) => {
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [stock, setStock] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name || !price) return;
        await createProduct({ name, price: Number(price), stock: Number(stock) });
        setName('');
        setPrice('');
        setStock('');
        onProductAdded();
    };

    return (
        <form onSubmit={handleSubmit} className="mb-4 p-3 border rounded">
            <h5>Add New Product</h5>
            <input className="form-control mb-2" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
            <input className="form-control mb-2" placeholder="Price" type="number" value={price} onChange={e => setPrice(e.target.value)} />
            <input className="form-control mb-2" placeholder="Stock" type="number" value={stock} onChange={e => setStock(e.target.value)} />
            <button type="submit" className="btn btn-primary">Add Product</button>
        </form>
    );
};

export default AddProduct;