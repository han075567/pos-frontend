import React, { useState, useEffect } from 'react';
import { fetchProducts, deleteProduct } from '../services/api';

const ProductList = ({ addToCart, onEditProduct, refreshTrigger }) => {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');

    useEffect(() => {
        loadProducts();
    }, [refreshTrigger]);

    const loadProducts = async () => {
        const { data } = await fetchProducts();
        setProducts(data);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            await deleteProduct(id);
            loadProducts();
        }
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="product-section">
            <h2>Products</h2>
            <input
                type="text"
                placeholder="Search products..."
                className="form-control mb-3"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
            />
            <div className="product-grid">
                {filteredProducts.map(product => (
                    <div key={product._id} className="product-card">
                        {product.imageUrl && (
                            <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '8px' }} />
                        )}
                        <h5 className="mt-2">{product.name}</h5>
                        <p className="text-primary fw-bold">{product.price.toLocaleString()} Ks</p>
                        <p className="text-muted small">Stock: {product.stock}</p>
                        <div className="d-flex gap-2">
                            <button
                                className="btn btn-sm btn-success flex-grow-1"
                                onClick={() => addToCart(product)}
                                disabled={product.stock === 0}
                            >
                                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                            </button>
                            <button
                                className="btn btn-sm btn-warning"
                                onClick={() => onEditProduct(product)}
                            >
                                Edit
                            </button>
                            <button
                                className="btn btn-sm btn-danger"
                                onClick={() => handleDelete(product._id)}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProductList;