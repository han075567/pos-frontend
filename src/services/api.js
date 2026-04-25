import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api'
});

// No token interceptor – plain requests

export const fetchProducts = (storeId) => API.get('/products', { params: { storeId } });
export const createProduct = (data) => API.post('/products', data);
export const updateProduct = (id, data) => API.put(`/products/${id}`, data);
export const deleteProduct = (id) => API.delete(`/products/${id}`);
export const createProductWithImage = (formData) => API.post('/products', formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const updateProductWithImage = (id, formData) => API.put(`/products/${id}`, formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const fetchLowStockProducts = () => API.get('/products/low-stock');

export const fetchOrders = () => API.get('/orders');
export const createOrder = (orderData) => API.post('/orders', orderData);

export const fetchPurchases = () => API.get('/purchases');
export const createPurchase = (data) => API.post('/purchases', data);

export const fetchCustomers = () => API.get('/customers');
export const createCustomer = (data) => API.post('/customers', data);
export const updateCustomer = (id, data) => API.put(`/customers/${id}`, data);
export const deleteCustomer = (id) => API.delete(`/customers/${id}`);

export const fetchDeliveries = () => API.get('/deliveries');
export const createDelivery = (data) => API.post('/deliveries', data);
export const updateDeliveryStatus = (id, status) => API.put(`/deliveries/${id}`, { status });

export const fetchReturns = () => API.get('/returns');
export const createReturn = (data) => API.post('/returns', data);

export const fetchExpenses = () => API.get('/expenses');
export const createExpense = (data) => API.post('/expenses', data);
export const updateExpense = (id, data) => API.put(`/expenses/${id}`, data);
export const deleteExpense = (id) => API.delete(`/expenses/${id}`);

export const getLoyaltySettings = () => API.get('/loyalty/settings');
export const updateLoyaltySettings = (data) => API.put('/loyalty/settings', data);

export const fetchSalesReport = (startDate, endDate) => API.get(`/reports/sales?startDate=${startDate}&endDate=${endDate}`);
export const fetchProfitReport = (startDate, endDate) => API.get(`/reports/profit?startDate=${startDate}&endDate=${endDate}`);

export const fetchSuppliers = () => API.get('/suppliers');
export const createSupplier = (data) => API.post('/suppliers', data);
export const updateSupplier = (id, data) => API.put(`/suppliers/${id}`, data);
export const deleteSupplier = (id) => API.delete(`/suppliers/${id}`);

export const fetchStores = () => API.get('/stores');
export const createStore = (data) => API.post('/stores', data);
export const updateStore = (id, data) => API.put(`/stores/${id}`, data);
export const deleteStore = (id) => API.delete(`/stores/${id}`);