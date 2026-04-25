import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import POSPage from './pages/POSPage';
import OrderList from './pages/OrderList';
import ProductsPage from './pages/ProductsPage';
import PurchasePage from './pages/PurchasePage';
import CustomersPage from './pages/CustomersPage';
import SuppliersPage from './pages/SuppliersPage';
import DeliveriesPage from './pages/DeliveriesPage';
import ReturnsPage from './pages/ReturnsPage';
import SalesReportPage from './pages/SalesReportPage';
import LoyaltySettingsPage from './pages/LoyaltySettingsPage';
import StockAlertsPage from './pages/StockAlertsPage';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="flex">
          <Sidebar />
          <div className="flex-1 min-h-screen bg-gray-100 lg:ml-64">
            <div className="p-4 md:p-6 lg:p-8">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/pos" element={<POSPage />} />
                <Route path="/orders" element={<OrderList />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/purchases" element={<PurchasePage />} />
                <Route path="/customers" element={<CustomersPage />} />
                <Route path="/suppliers" element={<SuppliersPage />} />
                <Route path="/deliveries" element={<DeliveriesPage />} />
                <Route path="/returns" element={<ReturnsPage />} />
                <Route path="/reports" element={<SalesReportPage />} />
                <Route path="/loyalty" element={<LoyaltySettingsPage />} />
                <Route path="/stock-alerts" element={<StockAlertsPage />} />
              </Routes>
            </div>
          </div>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;