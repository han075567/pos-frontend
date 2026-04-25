import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CustomAlert = ({ message, type = 'error', onClose, autoClose = 3000 }) => {
    useEffect(() => {
        if (autoClose) {
            const timer = setTimeout(() => onClose(), autoClose);
            return () => clearTimeout(timer);
        }
    }, [autoClose, onClose]);

    const bgColor = type === 'success' ? 'bg-green-500' : type === 'warning' ? 'bg-yellow-500' : 'bg-red-500';

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: -50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -50 }}
                className="fixed top-5 left-1/2 transform -translate-x-1/2 z-50"
            >
                <div className={`${bgColor} text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-4`}>
                    <span>{message}</span>
                    <button onClick={onClose} className="text-white hover:text-gray-200 font-bold text-lg leading-none">
                        &times;
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default CustomAlert;