import React, { useRef, useEffect } from 'react';
import JsBarcode from 'jsbarcode';

const BarcodeLabel = ({ product, onClose }) => {
    const barcodeRef = useRef(null);

    useEffect(() => {
        if (barcodeRef.current && product.barcode) {
            JsBarcode(barcodeRef.current, product.barcode, {
                format: "CODE128",
                width: 2,
                height: 40,
                displayValue: true
            });
        }
    }, [product]);

    const handlePrint = () => {
        const printContent = document.getElementById('print-area').innerHTML;
        const originalContent = document.body.innerHTML;
        document.body.innerHTML = printContent;
        window.print();
        document.body.innerHTML = originalContent;
        window.location.reload();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4">Barcode Label</h2>
                <div id="print-area" className="text-center p-4 border rounded">
                    <div>
                        <svg ref={barcodeRef}></svg>
                        <p className="mt-2 font-bold">{product.name}</p>
                        <p className="text-sm text-gray-600">{product.price.toLocaleString()} Ks</p>
                    </div>
                </div>
                <div className="flex gap-2 mt-4">
                    <button onClick={onClose} className="flex-1 bg-gray-300 py-2 rounded">Cancel</button>
                    <button onClick={handlePrint} className="flex-1 bg-blue-600 text-white py-2 rounded">Print Label</button>
                </div>
            </div>
        </div>
    );
};

export default BarcodeLabel;