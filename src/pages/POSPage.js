import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useStock } from '../context/StockContext';
import { createOrder, fetchCustomers, createCustomer, getLoyaltySettings, fetchStores } from '../services/api';
import ProductFormModal from '../components/ProductFormModal';
import BarcodeLabel from '../components/BarcodeLabel';
import CustomAlert from '../components/CustomAlert';
import { FiPrinter, FiSearch, FiPlus, FiMinus, FiTrash2, FiShoppingCart, FiTag, FiAlertCircle, FiMapPin, FiCalendar, FiLoader } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const KPAY_QR_URL = '/kpay.png';
const WAVE_QR_URL = '/wave.png';

const POSPage = () => {
  const { products, refreshProducts, setCurrentStoreId } = useStock();
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  // const [barcode, setBarcode] = useState('');
  const [customers, setCustomers] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '' });
  const [showBarcodeModal, setShowBarcodeModal] = useState(false);
  const [selectedProductForBarcode, setSelectedProductForBarcode] = useState(null);
  const barcodeInputRef = useRef(null);

  const [stores, setStores] = useState([]);
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [loadingStores, setLoadingStores] = useState(true);
  const prevStoreIdRef = useRef('');

  const [pointsToRedeem, setPointsToRedeem] = useState(0);
  const [loyaltySettings, setLoyaltySettings] = useState(null);
  const [customerPoints, setCustomerPoints] = useState(0);

  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashAmount, setCashAmount] = useState('');
  const [changeAmount, setChangeAmount] = useState(0);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrPaymentAmount, setQrPaymentAmount] = useState(0);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState('');

  const [alert, setAlert] = useState({ show: false, message: '', type: 'error' });
  const showAlert = (message, type = 'error') => setAlert({ show: true, message, type });

  const subtotal = cart.reduce((sum, i) => sum + (i.price || 0) * (i.quantity || 0), 0);
  const deliveryFee = deliveryAddress.trim() ? 4000 : 0;
  const totalWithFee = subtotal + deliveryFee;
  const discountAmount = (loyaltySettings?.isEnabled ? pointsToRedeem * (loyaltySettings?.pointsRedeemValue || 1) : 0);
  const finalTotalWithFee = Math.max(0, totalWithFee - discountAmount);

  const calculateChange = useCallback(() => {
    const paid = parseFloat(cashAmount);
    if (!isNaN(paid) && paid >= finalTotalWithFee) setChangeAmount(paid - finalTotalWithFee);
    else setChangeAmount(0);
  }, [cashAmount, finalTotalWithFee]);

  useEffect(() => {
    if (paymentMethod === 'cash') calculateChange();
  }, [paymentMethod, calculateChange]);

  useEffect(() => { loadStores(); }, []);

  useEffect(() => {
    if (selectedStoreId && selectedStoreId !== prevStoreIdRef.current) {
      setCurrentStoreId(selectedStoreId);
      refreshProducts(selectedStoreId);
      if (prevStoreIdRef.current !== '') {
        setCart([]);
        setPointsToRedeem(0);
        setCashAmount('');
        setChangeAmount(0);
        setDeliveryAddress('');
        setEstimatedDeliveryDate('');
      }
      prevStoreIdRef.current = selectedStoreId;
    }
  }, [selectedStoreId, setCurrentStoreId, refreshProducts]);

  useEffect(() => {
    if (barcodeInputRef.current) barcodeInputRef.current.focus();
    loadCustomers();
    loadLoyaltySettings();
  }, []);

  const loadStores = async () => {
    try {
      setLoadingStores(true);
      const { data } = await fetchStores();
      setStores(data);
      if (data.length > 0) setSelectedStoreId(data[0]._id);
    } catch (err) { console.error(err); } finally { setLoadingStores(false); }
  };

  const loadCustomers = async () => {
    try { const { data } = await fetchCustomers(); setCustomers(data); } catch (err) { console.error(err); }
  };

  const loadLoyaltySettings = async () => {
    try { const { data } = await getLoyaltySettings(); setLoyaltySettings(data); } catch (err) { console.error(err); }
  };

  const handleCustomerSelect = (customerId) => {
    setSelectedCustomerId(customerId);
    if (customerId) {
      const customer = customers.find(c => c._id === customerId);
      setCustomerPoints(customer?.points || 0);
      if (customer?.address && !deliveryAddress) setDeliveryAddress(customer.address);
    } else {
      setCustomerPoints(0);
    }
    setPointsToRedeem(0);
  };

  const addToCart = (product) => {
    if (!product || !product._id) return showAlert('Invalid product', 'error');
    if (product.stock <= 0) return showAlert(`${product.name} out of stock`, 'error');
    setCart(prev => {
      const existing = prev.find(item => item._id === product._id);
      if (existing) return prev.map(item => item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...prev, { _id: product._id, name: product.name, price: product.price, stock: product.stock, quantity: 1 }];
    });
    showAlert(`Added ${product.name} to cart`, 'success');
  };

  const removeFromCart = (index) => setCart(prev => prev.filter((_, i) => i !== index));
  const updateQuantity = (index, newQty) => {
    if (newQty <= 0) return removeFromCart(index);
    setCart(prev => prev.map((item, i) => i === index ? { ...item, quantity: newQty } : item));
  };
  const clearCart = () => setCart([]);

  const printReceipt = (orderData) => {
    const receiptWindow = window.open('', '_blank');
    receiptWindow.document.write(`
      <html><head><title>Receipt</title>
      <style>body{font-family:monospace;width:300px;margin:20px auto;}h2{text-align:center;}.divider{border-top:1px dashed #000;margin:10px 0;}</style>
      </head><body>
      <h2>POS System</h2>
      <p>Date: ${new Date().toLocaleString()}</p>
      <p>Customer: ${orderData.customerName || 'Walk-in'}</p>
      ${orderData.pointsRedeemed ? `<p>Points redeemed: ${orderData.pointsRedeemed}</p>` : ''}
      <div class="divider"></div>
      ${orderData.items.map(i => `<p>${i.name} x${i.quantity} = ${(i.price*i.quantity).toLocaleString()} Ks</p>`).join('')}
      ${orderData.deliveryFee ? `<p>Delivery Fee: ${orderData.deliveryFee.toLocaleString()} Ks</p>` : ''}
      <div class="divider"></div>
      <p class="total">Total: ${orderData.totalAmount.toLocaleString()} Ks</p>
      <p>Payment: ${orderData.paymentMethod}</p>
      ${orderData.cashAmount ? `<p>Cash: ${orderData.cashAmount} Ks | Change: ${orderData.changeAmount} Ks</p>` : ''}
      <p>Thank you!</p>
      </body></html>
    `);
    receiptWindow.document.close();
    receiptWindow.print();
    receiptWindow.close();
  };

  const submitOrder = async () => {
    if (cart.length === 0) return showAlert('Cart empty', 'error');
    if (!selectedStoreId) return showAlert('Select a store', 'error');
    const originalTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    let usedPoints = 0, finalAmt = originalTotal;
    if (loyaltySettings?.isEnabled) {
      usedPoints = pointsToRedeem;
      finalAmt = Math.max(0, originalTotal - usedPoints * (loyaltySettings.pointsRedeemValue || 1));
    }
    if (paymentMethod === 'points' && finalAmt !== 0) {
      showAlert('Points payment requires full coverage of order total.', 'error');
      return;
    }

    const orderData = {
      items: cart.map(item => ({ productId: item._id, name: item.name, quantity: item.quantity, price: item.price })),
      totalAmount: originalTotal,
      paymentMethod,
      customerId: selectedCustomerId || null,
      pointsRedeemed: usedPoints,
      storeId: selectedStoreId,
      deliveryAddress: deliveryAddress.trim(),
      estimatedDeliveryDate: estimatedDeliveryDate || null
    };
    if (paymentMethod === 'cash' && finalTotalWithFee > 0) {
      const paid = parseFloat(cashAmount);
      if (isNaN(paid) || paid < finalTotalWithFee) return showAlert(`Cash must be at least ${finalTotalWithFee.toLocaleString()} Ks`, 'error');
      orderData.cashAmount = paid;
      orderData.changeAmount = paid - finalTotalWithFee;
    } else if (paymentMethod === 'cash') {
      orderData.cashAmount = 0;
      orderData.changeAmount = 0;
    }

    setCheckoutLoading(true);
    try {
      const response = await createOrder(orderData);
      const customerName = selectedCustomerId ? customers.find(c => c._id === selectedCustomerId)?.name : 'Walk-in';
      printReceipt({ ...orderData, customerName, deliveryFee, totalAmount: response.data.totalAmount });
      clearCart();
      setSelectedCustomerId('');
      setPointsToRedeem(0);
      setCustomerPoints(0);
      setCashAmount('');
      setChangeAmount(0);
      setDeliveryAddress('');
      setEstimatedDeliveryDate('');
      refreshProducts(selectedStoreId);
      loadCustomers();
      showAlert('Order placed successfully!', 'success');
    } catch (err) {
      console.error(err);
      showAlert(err.response?.data?.message || 'Order failed', 'error');
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return showAlert('Cart empty', 'error');
    if (paymentMethod === 'kpay' || paymentMethod === 'wave') {
      setQrPaymentAmount(finalTotalWithFee);
      setShowQRModal(true);
      return;
    }
    await submitOrder();
  };

  // Barcode handler now inline inside input onKeyDown
  // removed separate handleBarcodeSubmit function

  const handleAddCustomer = async () => {
    if (!newCustomer.name) return showAlert('Name required', 'error');
    try {
      await createCustomer(newCustomer);
      await loadCustomers();
      setShowCustomerForm(false);
      setNewCustomer({ name: '', phone: '', email: '' });
    } catch (err) { showAlert('Error adding customer', 'error'); }
  };

  const filteredProducts = products.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) || (p.barcode && p.barcode.includes(search))
  );

  if (loadingStores) return <div className="p-8 text-center">Loading stores...</div>;
  if (stores.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-8 max-w-md mx-auto">
          <FiAlertCircle className="text-yellow-600 text-5xl mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">No Store Found</h2>
          <p className="text-gray-600 mb-4">Create a store first.</p>
          <Link to="/stores" className="bg-blue-600 text-white px-4 py-2 rounded inline-block">Go to Stores</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Point of Sale</h1>
        <button onClick={() => setShowProductForm(true)} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"><FiPlus /> Add Product</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="relative mb-4">
            <FiSearch className="absolute left-3 top-3 text-gray-400" />
            <input type="text" placeholder="Search products..." className="w-full p-3 pl-10 border rounded-lg" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {filteredProducts.map(product => (
              <div key={product._id} className="bg-white rounded-xl shadow p-4 border hover:shadow-lg transition">
                {product.imageUrl && <img src={`http://localhost:5000${product.imageUrl}`} alt={product.name} className="w-full h-32 object-cover rounded-md mb-2" />}
                <h3 className="font-semibold">{product.name}</h3>
                <p className="text-green-600 font-bold">{product.price?.toLocaleString()} Ks</p>
                <p className={`text-sm ${product.stock < 5 ? 'text-red-500' : 'text-gray-500'}`}>Stock: {product.stock}</p>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => addToCart(product)} className="flex-1 bg-green-600 text-white px-2 py-1 rounded text-sm hover:bg-green-700">Add to Cart</button>
                  <button onClick={() => { setSelectedProductForBarcode(product); setShowBarcodeModal(true); }} className="bg-purple-600 text-white px-2 py-1 rounded text-sm flex items-center gap-1"><FiTag size={14} /> Barcode</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-4 h-fit sticky top-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><FiShoppingCart /> Cart ({cart.reduce((s,i)=>s+i.quantity,0)})</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Customer</label>
            <div className="flex gap-2">
              <select value={selectedCustomerId} onChange={e => handleCustomerSelect(e.target.value)} className="flex-1 p-2 border rounded">
                <option value="">Walk-in</option>
                {customers.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
              <button onClick={() => setShowCustomerForm(true)} className="bg-blue-600 text-white px-3 rounded">+ New</button>
            </div>
          </div>

          {cart.length === 0 ? <p className="text-gray-500">No items</p> : (
            <>
              <div className="space-y-3 max-h-96 overflow-auto">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center border-b pb-2">
                    <div><p className="font-medium">{item.name}</p><p className="text-sm text-gray-600">{item.price?.toLocaleString()} Ks x {item.quantity}</p></div>
                    <div className="flex gap-2 items-center">
                      <button onClick={() => updateQuantity(idx, item.quantity - 1)} className="p-1 bg-gray-200 rounded"><FiMinus /></button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(idx, item.quantity + 1)} className="p-1 bg-gray-200 rounded"><FiPlus /></button>
                      <button onClick={() => removeFromCart(idx)} className="text-red-500"><FiTrash2 /></button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t">
                <p className="text-lg font-bold">Subtotal: {subtotal.toLocaleString()} Ks</p>
                {deliveryFee > 0 && <p className="text-sm text-gray-600">Delivery Fee: + {deliveryFee.toLocaleString()} Ks</p>}
                <p className="text-sm text-gray-600">Total before discount: {totalWithFee.toLocaleString()} Ks</p>

                {loyaltySettings?.isEnabled && selectedCustomerId && customerPoints >= loyaltySettings.minPointsRedeem && totalWithFee > 0 && (
                  <div className="mt-3">
                    <label className="block text-sm font-medium mb-1">Redeem Points</label>
                    <div className="flex gap-2 items-center">
                      <input type="number" min="0" max={Math.min(customerPoints, Math.floor(totalWithFee / (loyaltySettings.pointsRedeemValue || 1)))} value={pointsToRedeem} onChange={(e) => { let val = Number(e.target.value); if (isNaN(val)) val = 0; const maxPointsByCart = Math.floor(totalWithFee / (loyaltySettings.pointsRedeemValue || 1)); const maxAllowed = Math.min(customerPoints, maxPointsByCart); val = Math.min(val, maxAllowed); setPointsToRedeem(val); }} className="flex-1 p-2 border rounded" />
                      <span className="text-sm">= {(pointsToRedeem * (loyaltySettings.pointsRedeemValue || 1)).toLocaleString()} Ks off</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Available: {customerPoints} points | Min redeem: {loyaltySettings.minPointsRedeem}</p>
                  </div>
                )}
                {discountAmount > 0 && <p className="text-sm text-green-600">Discount: -{discountAmount.toLocaleString()} Ks</p>}
                <p className="text-xl font-bold mt-2">Total: {finalTotalWithFee.toLocaleString()} Ks</p>

                <div className="mt-3">
                  <label className="block text-sm font-medium mb-1">Payment Method</label>
                  <select value={paymentMethod} onChange={(e) => { setPaymentMethod(e.target.value); if (e.target.value !== 'cash') { setCashAmount(''); setChangeAmount(0); } }} className="w-full p-2 border rounded">
                    <option value="cash">Cash</option><option value="kpay">KBZPay</option><option value="wave">Wave Money</option><option value="points">Points</option>
                  </select>
                </div>

                {paymentMethod === 'cash' && finalTotalWithFee > 0 && (
                  <div className="mt-3">
                    <label className="block text-sm font-medium mb-1">Cash Received (Ks)</label>
                    <input type="number" min={finalTotalWithFee} step="1000" value={cashAmount} onChange={e => setCashAmount(e.target.value)} className="w-full p-2 border rounded" placeholder={`Min ${finalTotalWithFee.toLocaleString()}`} />
                    {changeAmount > 0 && <p className="text-green-600">Change: {changeAmount.toLocaleString()} Ks</p>}
                  </div>
                )}

                {paymentMethod === 'points' && (
                  <div className="mt-3 p-2 bg-blue-50 rounded text-sm">
                    {finalTotalWithFee === 0 ? <p className="text-green-600">✅ Order will be paid entirely with points.</p> : <p className="text-red-600">⚠️ Redeem more points to cover the full amount (including delivery fee).</p>}
                  </div>
                )}

                <div className="mt-3">
                  <label className="block text-sm font-medium mb-1 flex items-center gap-1"><FiMapPin /> Delivery Address (optional)</label>
                  <textarea rows="2" className="w-full p-2 border rounded" placeholder="Enter delivery address (4,000 Ks fee applies)" value={deliveryAddress} onChange={e => setDeliveryAddress(e.target.value)} />
                </div>
                <div className="mt-3">
                  <label className="block text-sm font-medium mb-1 flex items-center gap-1"><FiCalendar /> Estimated Delivery Date</label>
                  <input type="date" className="w-full p-2 border rounded" value={estimatedDeliveryDate} onChange={e => setEstimatedDeliveryDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
                </div>

                <button onClick={handleCheckout} disabled={checkoutLoading} className="w-full mt-3 bg-green-600 text-white py-2 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50">
                  {checkoutLoading ? <FiLoader className="animate-spin" /> : <FiPrinter />}
                  {checkoutLoading ? 'Processing...' : 'Checkout & Print Receipt'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {showProductForm && <ProductFormModal product={editingProduct} stores={stores} selectedStoreId={selectedStoreId} onClose={() => { setShowProductForm(false); setEditingProduct(null); }} onSuccess={() => { refreshProducts(selectedStoreId); setShowProductForm(false); setEditingProduct(null); }} />}
      {showCustomerForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add Customer</h2>
            <input type="text" placeholder="Name" className="w-full p-2 border rounded mb-2" value={newCustomer.name} onChange={e => setNewCustomer({ ...newCustomer, name: e.target.value })} />
            <input type="text" placeholder="Phone" className="w-full p-2 border rounded mb-2" value={newCustomer.phone} onChange={e => setNewCustomer({ ...newCustomer, phone: e.target.value })} />
            <input type="email" placeholder="Email" className="w-full p-2 border rounded mb-4" value={newCustomer.email} onChange={e => setNewCustomer({ ...newCustomer, email: e.target.value })} />
            <div className="flex gap-2"><button onClick={() => setShowCustomerForm(false)} className="flex-1 bg-gray-300 py-2 rounded">Cancel</button><button onClick={handleAddCustomer} className="flex-1 bg-blue-600 text-white py-2 rounded">Save</button></div>
          </div>
        </div>
      )}
      {showBarcodeModal && selectedProductForBarcode && <BarcodeLabel product={selectedProductForBarcode} onClose={() => { setShowBarcodeModal(false); setSelectedProductForBarcode(null); }} />}
      {showQRModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{paymentMethod === 'kpay' ? 'KBZPay Payment' : 'Wave Money Payment'}</h2>
            <p className="text-center text-lg mb-2">Amount: {qrPaymentAmount.toLocaleString()} Ks</p>
            <div className="flex justify-center mb-4"><img src={paymentMethod === 'kpay' ? KPAY_QR_URL : WAVE_QR_URL} alt="QR" className="w-48 h-48 object-contain border p-2" onError={(e) => e.target.src = 'https://via.placeholder.com/200?text=QR+Code'}/></div>
            <p className="text-sm text-gray-600 text-center mb-4">Scan QR with {paymentMethod === 'kpay' ? 'KBZPay' : 'Wave Money'}</p>
            <div className="flex gap-2"><button onClick={() => setShowQRModal(false)} className="flex-1 bg-gray-300 py-2 rounded">Cancel</button><button onClick={async () => { setShowQRModal(false); await submitOrder(); }} className="flex-1 bg-green-600 text-white py-2 rounded">I have paid</button></div>
          </div>
        </div>
      )}
      {alert.show && <CustomAlert message={alert.message} type={alert.type} onClose={() => setAlert({ show: false, message: '', type: 'error' })} />}
    </div>
  );
};

export default POSPage;