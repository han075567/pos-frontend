import React, { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { FaFileExcel, FaChartLine } from 'react-icons/fa';

const SalesReportPage = () => {
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5000/api/reports/sales?startDate=${startDate}&endDate=${endDate}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReport(res.data);
    } catch (err) {
      alert('Failed to load report');
    }
    setLoading(false);
  };

  const exportToExcel = () => {
    const wsData = [
      ['Sales Report', `${startDate} to ${endDate}`],
      [],
      ['Total Sales', report.totalSales.toLocaleString() + ' Ks'],
      ['Total Orders', report.totalOrders],
      [],
      ['Top Products', 'Quantity', 'Revenue (Ks)'],
      ...report.topProducts.map(p => [p.name, p.quantity, p.revenue.toLocaleString()]),
      [],
      ['Daily Breakdown', 'Sales (Ks)', 'Orders'],
      ...report.dailyBreakdown.map(d => [d.date, d.sales.toLocaleString(), d.orders])
    ];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sales Report');
    XLSX.writeFile(wb, `sales_report_${startDate}_to_${endDate}.xlsx`);
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-6">Sales Reports</h1>
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-medium mb-1">Start Date</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="border rounded p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">End Date</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="border rounded p-2" />
          </div>
          <button onClick={fetchReport} className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2">
            <FaChartLine /> Generate Report
          </button>
        </div>
      </div>

      {loading && <p>Loading...</p>}

      {report && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-bold mb-2">Total Sales</h2>
              <p className="text-3xl text-green-600">{report.totalSales.toLocaleString()} Ks</p>
            </div>
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-xl font-bold mb-2">Total Orders</h2>
              <p className="text-3xl text-blue-600">{report.totalOrders}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-bold mb-4">Top 10 Products</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr><th className="p-2 text-left">Product</th><th className="p-2 text-left">Qty Sold</th><th className="p-2 text-left">Revenue (Ks)</th></tr>
                </thead>
                <tbody>
                  {report.topProducts.map((p, i) => (
                    <tr key={i} className="border-b"><td className="p-2">{p.name}</td><td className="p-2">{p.quantity}</td><td className="p-2">{p.revenue.toLocaleString()}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-bold mb-4">Daily Breakdown</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr><th className="p-2 text-left">Date</th><th className="p-2 text-left">Sales (Ks)</th><th className="p-2 text-left">Orders</th></tr>
                </thead>
                <tbody>
                  {report.dailyBreakdown.map((d, i) => (
                    <tr key={i} className="border-b"><td className="p-2">{d.date}</td><td className="p-2">{d.sales.toLocaleString()}</td><td className="p-2">{d.orders}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex gap-4">
            <button onClick={exportToExcel} className="bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2"><FaFileExcel /> Export to Excel</button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default SalesReportPage;