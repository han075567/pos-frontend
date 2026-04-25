import React, { useState, useEffect } from 'react';
import { fetchProducts } from '../services/api';
import JsBarcode from 'jsbarcode';

const BulkBarcodePage = () => {
    const [products, setProducts] = useState([]);
    const [selected, setSelected] = useState([]);
    useEffect(() => { loadProducts(); }, []);

    const loadProducts = async () => {
        const { data } = await fetchProducts();
        setProducts(data);
    };

    const toggleSelect = (product) => {
        if (selected.includes(product._id)) {
            setSelected(selected.filter(id => id !== product._id));
        } else {
            setSelected([...selected, product._id]);
        }
    };

    const printLabels = () => {
        const printWindow = window.open('', '_blank');
        printWindow.document.write('<html><head><title>Barcode Labels</title></head><body>');
        printWindow.document.write('<div style="display: flex; flex-wrap: wrap; gap: 20px;">');
        selected.forEach(id => {
            const product = products.find(p => p._id === id);
            if (product && product.barcode) {
                const canvas = document.createElement('canvas');
                JsBarcode(canvas, product.barcode, { format: "CODE128", width: 2, height: 40 });
                printWindow.document.write(`
          <div style="text-align: center; border: 1px dashed #ccc; padding: 10px; width: 200px;">
            <img src="${canvas.toDataURL()}" />
            <p>${product.name}</p>
            <p>${product.price.toLocaleString()} Ks</p>
          </div>
        `);
            }
        });
        printWindow.document.write('</div></body></html>');
        printWindow.document.close();
        printWindow.print();
    };

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6">Bulk Barcode Printing</h1>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {products.map(p => (
                    <div key={p._id} className="border rounded p-2 flex items-center gap-2">
                        <input type="checkbox" checked={selected.includes(p._id)} onChange={() => toggleSelect(p)} />
                        <span>{p.name}</span>
                    </div>
                ))}
            </div>
            <button onClick={printLabels} className="bg-blue-600 text-white px-4 py-2 rounded" disabled={selected.length === 0}>Print Selected Labels</button>
        </div>
    );
};

export default BulkBarcodePage;