import React from 'react';

const Cart = ({ cartItems, removeFromCart, updateQuantity }) => {
    const total = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    if (cartItems.length === 0) {
        return (
            <div className="cart-section text-center text-muted">
                <h4>Shopping Cart</h4>
                <p>Your cart is empty</p>
            </div>
        );
    }

    return (
        <div className="cart-section">
            <h4>Shopping Cart</h4>
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {cartItems.map((item, idx) => (
                    <div key={idx} className="cart-item">
                        <div className="cart-item-info">
                            <div><strong>{item.name}</strong></div>
                            <div>{item.price.toLocaleString()} Ks x {item.quantity}</div>
                            <div className="text-primary">= {(item.price * item.quantity).toLocaleString()} Ks</div>
                        </div>
                        <div className="cart-item-controls">
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => updateQuantity(idx, item.quantity - 1)}>-</button>
                            <span className="mx-1">{item.quantity}</span>
                            <button className="btn btn-sm btn-outline-secondary" onClick={() => updateQuantity(idx, item.quantity + 1)}>+</button>
                            <button className="btn btn-sm btn-danger" onClick={() => removeFromCart(idx)}>🗑</button>
                        </div>
                    </div>
                ))}
            </div>
            <hr />
            <h5>Total: {total.toLocaleString()} Ks</h5>
        </div>
    );
};

export default Cart;