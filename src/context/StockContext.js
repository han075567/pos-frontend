import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { fetchProducts, fetchStores } from '../services/api';
import { useSocket } from './SocketContext';

const StockContext = createContext();

export const useStock = () => useContext(StockContext);

export const StockProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentStoreId, setCurrentStoreId] = useState(null);
    const { socket } = useSocket();

    const refreshProducts = useCallback(async (storeId = currentStoreId) => {
        if (!storeId) return;
        setLoading(true);
        try {
            const response = await fetchProducts(storeId);
            setProducts(response.data);
        } catch (err) {
            console.error("Failed to fetch products", err);
        } finally {
            setLoading(false);
        }
    }, [currentStoreId]);

    // Load stores and set default store
    useEffect(() => {
        const initStore = async () => {
            try {
                const { data } = await fetchStores();
                if (data.length > 0) {
                    setCurrentStoreId(data[0]._id);
                } else {
                    console.warn('No stores found – create a store first');
                    setLoading(false);
                }
            } catch (err) {
                console.error('Failed to load stores', err);
                setLoading(false);
            }
        };
        initStore();
    }, []);

    useEffect(() => {
        if (currentStoreId) refreshProducts(currentStoreId);
    }, [currentStoreId, refreshProducts]);

    // WebSocket real‑time updates
    useEffect(() => {
        if (!socket) return;
        const handleStockUpdate = () => refreshProducts(currentStoreId);
        socket.on('stockUpdated', handleStockUpdate);
        return () => socket.off('stockUpdated', handleStockUpdate);
    }, [socket, currentStoreId, refreshProducts]);

    return (
        <StockContext.Provider value={{ products, loading, refreshProducts, setCurrentStoreId, currentStoreId }}>
            {children}
        </StockContext.Provider>
    );
};