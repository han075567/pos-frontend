import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { StockProvider } from './context/StockContext';
import { SocketProvider } from './context/SocketContext';
import { CartProvider } from './context/CartContext';
import * as serviceWorkerRegistration from './serviceWorkerRegistration';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <SocketProvider>
      <StockProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </StockProvider>
    </SocketProvider>
  </React.StrictMode>
);

serviceWorkerRegistration.register();