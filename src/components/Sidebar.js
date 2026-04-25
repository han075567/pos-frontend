import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaTachometerAlt, FaShoppingCart, FaListAlt, FaBoxes, FaUsers,
  FaTruck, FaUndoAlt, FaChartBar, FaGift,
  FaExclamationTriangle, FaBars, FaTimes
} from 'react-icons/fa';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);

  const allLinks = [
    { to: '/', icon: FaTachometerAlt, label: 'Dashboard' },
    { to: '/pos', icon: FaShoppingCart, label: 'POS' },
    { to: '/orders', icon: FaListAlt, label: 'Orders' },
    { to: '/products', icon: FaBoxes, label: 'Products' },
    { to: '/purchases', icon: FaBoxes, label: 'Purchases' },
    { to: '/customers', icon: FaUsers, label: 'Customers' },
    { to: '/suppliers', icon: FaTruck, label: 'Suppliers' },
    { to: '/deliveries', icon: FaTruck, label: 'Deliveries' },
    { to: '/returns', icon: FaUndoAlt, label: 'Returns' },
    { to: '/reports', icon: FaChartBar, label: 'Reports' },
    { to: '/loyalty', icon: FaGift, label: 'Loyalty' },
    { to: '/stock-alerts', icon: FaExclamationTriangle, label: 'Stock Alerts' },
  ];

  return (
    <>
      {/* Hamburger button – visible only on mobile */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 bg-blue-600 text-white p-2 rounded-lg shadow-md lg:hidden"
      >
        {isOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
      </button>

      <AnimatePresence>
        {(isOpen || window.innerWidth >= 1024) && (
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ duration: 0.3 }}
            className="fixed left-0 top-0 h-screen w-64 bg-gray-900 text-white shadow-lg z-40 overflow-y-auto flex flex-col"
          >
            <div className="p-6 flex-1">
              <h1 className="text-2xl font-bold mb-8">POS System</h1>
              <nav className="space-y-2">
                {allLinks.map(link => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-lg transition duration-200 ${
                        isActive ? 'bg-gray-700' : 'hover:bg-gray-800'
                      }`
                    }
                  >
                    <link.icon /> {link.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Overlay – closes sidebar when clicking outside (mobile only) */}
      {isOpen && window.innerWidth < 1024 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden" onClick={() => setIsOpen(false)} />
      )}
    </>
  );
};

export default Sidebar;