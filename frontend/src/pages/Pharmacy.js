import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MedicalDisclaimer from '../components/MedicalDisclaimer';

const urgentMedicines = [
  { id: 'um1', name: 'Paracetamol 500mg', description: 'Fast relief from fever and pain', price: 20, stock: 500, urgent: true },
  { id: 'um2', name: 'Aspirin 75mg', description: 'Blood thinner and pain relief', price: 30, stock: 350, urgent: true },
  { id: 'um3', name: 'Cetirizine 10mg', description: 'Quick allergy relief medication', price: 50, stock: 300, urgent: true },
  { id: 'um4', name: 'Omeprazole 20mg', description: 'Reduces stomach acid instantly', price: 80, stock: 250, urgent: true },
  { id: 'um5', name: 'Ibuprofen 400mg', description: 'Anti-inflammatory pain reliever', price: 45, stock: 400, urgent: true },
  { id: 'um6', name: 'Cough Syrup', description: 'Relief from cough and cold', price: 90, stock: 220, urgent: true },
  { id: 'um7', name: 'Antacid Tablets', description: 'Quick relief from acidity', price: 35, stock: 300, urgent: true },
  { id: 'um8', name: 'Dolo 650mg', description: 'Effective fever reducer', price: 25, stock: 450, urgent: true }
];

const healthcareProducts = [
  {
    id: 'h1', name: 'Dettol Antiseptic Liquid', category: 'Hygiene Products',
    description: 'Trusted antiseptic liquid for wound cleaning', image: '🧴',
    sizes: [
      { size: 'Small', volume: '100ml', price: 85 },
      { size: 'Medium', volume: '250ml', price: 180 },
      { size: 'Large', volume: '500ml', price: 320 },
      { size: 'Very Large', volume: '1L', price: 580 }
    ]
  },
  {
    id: 'h2', name: 'Dettol Handwash', category: 'Hygiene Products',
    description: 'Antibacterial handwash for germ protection', image: '🧼',
    sizes: [
      { size: 'Small', volume: '100ml', price: 45 },
      { size: 'Medium', volume: '250ml', price: 95 },
      { size: 'Large', volume: '500ml', price: 165 },
      { size: 'Very Large', volume: '1L', price: 290 }
    ]
  },
  {
    id: 'h3', name: 'Hand Sanitizer', category: 'Hygiene Products',
    description: 'Alcohol-based sanitizer kills 99.9% germs', image: '🧴',
    sizes: [
      { size: 'Small', volume: '50ml', price: 30 },
      { size: 'Medium', volume: '100ml', price: 55 },
      { size: 'Large', volume: '250ml', price: 120 },
      { size: 'Very Large', volume: '500ml', price: 210 }
    ]
  },
  {
    id: 'h4', name: 'Antibacterial Soap', category: 'Hygiene Products',
    description: 'Gentle soap with antibacterial properties', image: '🧼',
    sizes: [
      { size: 'Small', volume: '75g', price: 25 },
      { size: 'Medium', volume: '125g', price: 40 },
      { size: 'Large', volume: '200g', price: 65 }
    ]
  },
  {
    id: 'h5', name: 'N95 Face Mask', category: 'Health Essentials',
    description: 'Premium quality protective face masks', image: '😷',
    sizes: [
      { size: 'Pack of 5', volume: '5 pcs', price: 150 },
      { size: 'Pack of 10', volume: '10 pcs', price: 280 },
      { size: 'Pack of 20', volume: '20 pcs', price: 520 },
      { size: 'Pack of 50', volume: '50 pcs', price: 1200 }
    ]
  },
  {
    id: 'h6', name: 'Latex Gloves', category: 'Medical Equipment',
    description: 'Disposable medical examination gloves', image: '🧤',
    sizes: [
      { size: 'Pack of 10', volume: '10 pairs', price: 120 },
      { size: 'Pack of 25', volume: '25 pairs', price: 280 },
      { size: 'Pack of 50', volume: '50 pairs', price: 520 },
      { size: 'Pack of 100', volume: '100 pairs', price: 950 }
    ]
  },
  {
    id: 'h7', name: 'Digital Thermometer', category: 'Medical Equipment',
    description: 'Fast and accurate temperature measurement', image: '🌡️',
    sizes: [{ size: 'Standard', volume: '1 unit', price: 250 }]
  },
  {
    id: 'h8', name: 'First Aid Kit', category: 'First Aid',
    description: 'Complete emergency medical supplies', image: '🩹',
    sizes: [
      { size: 'Basic', volume: '20 items', price: 350 },
      { size: 'Standard', volume: '50 items', price: 650 },
      { size: 'Premium', volume: '100 items', price: 1200 }
    ]
  }
];

const Pharmacy = () => {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('medicines');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/pharmacy/medicines', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMedicines(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const addToCart = (item, selectedSize = null) => {
    const itemId = item._id || item.id;
    const itemKey = selectedSize ? `${itemId}-${selectedSize.size}` : itemId;
    
    const existing = cart.find(cartItem => cartItem.key === itemKey);
    if (existing) {
      setCart(cart.map(cartItem => 
        cartItem.key === itemKey ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
      ));
    } else {
      const newItem = {
        ...item,
        key: itemKey,
        quantity: 1,
        selectedSize: selectedSize,
        price: selectedSize ? selectedSize.price : item.price
      };
      setCart([...cart, newItem]);
    }
  };

  const buyNow = (item, selectedSize = null) => {
    addToCart(item, selectedSize);
    alert('Item added to cart! Proceed to checkout.');
  };

  const removeFromCart = (key) => {
    setCart(cart.filter(item => item.key !== key));
  };

  const updateQuantity = (key, quantity) => {
    if (quantity < 1) return;
    setCart(cart.map(item => item.key === key ? { ...item, quantity } : item));
  };

  const placeOrder = async () => {
    if (cart.length === 0) return alert('Cart is empty');
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/pharmacy/orders', 
        { items: cart },
        { headers: { Authorization: `Bearer ${token}` }}
      );
      alert('Order placed successfully!');
      setCart([]);
    } catch (err) {
      alert('Failed to place order');
    }
    setLoading(false);
  };

  const allMedicines = [...medicines, ...urgentMedicines];
  const filteredMedicines = allMedicines.filter(m => 
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  const categories = ['All', 'Hygiene Products', 'First Aid', 'Medical Equipment', 'Health Essentials'];
  
  const filteredProducts = healthcareProducts.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const ProductCard = ({ product }) => {
    const [selectedSize, setSelectedSize] = useState(product.sizes[0]);

    return (
      <div className="modern-card p-4 md:p-5 card-hover animate-fadeIn">
        <div className="text-5xl md:text-6xl text-center mb-3">{product.image}</div>
        <h3 className="font-bold text-base md:text-lg text-gray-800 mb-2">{product.name}</h3>
        <p className="text-xs md:text-sm text-gray-600 mb-3 h-10">{product.description}</p>
        <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full mb-3">
          {product.category}
        </span>
        
        <div className="mb-3">
          <label className="text-xs md:text-sm font-semibold text-gray-700 block mb-2">Select Size:</label>
          <div className="grid grid-cols-2 gap-2">
            {product.sizes.map((size, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedSize(size)}
                className={`px-2 md:px-3 py-2 rounded-lg text-xs md:text-sm font-medium transition-all ${
                  selectedSize.size === size.size
                    ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {size.size}
                <div className="text-xs">{size.volume}</div>
              </button>
            ))}
          </div>
        </div>
        
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <p className="text-xl md:text-2xl font-bold text-emerald-600">₹{selectedSize.price}</p>
          <button
            onClick={() => addToCart(product, selectedSize)}
            className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-3 md:px-4 py-2 rounded-lg font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all flex items-center gap-1 text-sm md:text-base"
          >
            🛒 Add
          </button>
        </div>
        
        <button
          onClick={() => buyNow(product, selectedSize)}
          className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-2 rounded-lg font-semibold hover:from-blue-600 hover:to-cyan-600 transition-all text-sm md:text-base"
        >
          ⚡ Buy Now
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-3 gradient-text animate-fadeIn">🏥 Pharmacy & Healthcare</h1>
        <p className="text-center text-gray-600 mb-2 text-sm md:text-base">Your trusted healthcare shopping destination</p>

        {/* Medical Disclaimer */}
        <MedicalDisclaimer
          variant="warning"
          title="Medical Disclaimer"
          message="The medicines listed here are for informational and purchase purposes only. Always consult a qualified doctor before taking any medication. Do not self-medicate."
        />

        {/* Call to Order Banner */}
        <div className="modern-card p-4 mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 max-w-2xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="text-center sm:text-left flex-1">
              <p className="font-bold text-green-700 text-lg">📞 Call to Order Medicines</p>
              <p className="text-green-600 text-sm">Prefer ordering by phone? Call our pharmacy directly and place your order instantly!</p>
            </div>
            <div className="flex flex-col gap-2">
              <a href="tel:+911800001234"
                className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl font-bold hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg text-sm whitespace-nowrap">
                📞 Call Now: 1800-001-234
              </a>
              <a href="https://wa.me/911234567890" target="_blank" rel="noreferrer"
                className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl font-bold hover:from-teal-600 hover:to-cyan-600 transition-all shadow-lg text-sm whitespace-nowrap">
                💬 WhatsApp Order
              </a>
            </div>
          </div>
        </div>
        
        {/* Search Bar - Top */}
        <div className="glass-effect p-3 md:p-4 rounded-2xl shadow-lg mb-6 max-w-2xl mx-auto">
          <input
            type="text"
            placeholder={`🔍 Search ${activeTab === 'medicines' ? 'medicines' : 'healthcare products'}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3 md:px-4 py-2 md:py-3 border-2 border-emerald-300 rounded-xl focus:border-emerald-500 transition-all text-sm md:text-base"
          />
        </div>

        {/* Tabs */}
        <div className="flex justify-center gap-3 md:gap-4 mb-6 md:mb-8 px-2">
          <button
            onClick={() => setActiveTab('medicines')}
            className={`px-4 md:px-6 py-2 md:py-3 rounded-xl font-semibold transition-all text-sm md:text-base ${
              activeTab === 'medicines'
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            💊 Medicines
          </button>
          <button
            onClick={() => setActiveTab('healthcare')}
            className={`px-4 md:px-6 py-2 md:py-3 rounded-xl font-semibold transition-all text-sm md:text-base ${
              activeTab === 'healthcare'
                ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            🧴 Healthcare
          </button>
        </div>

        <div className="grid lg:grid-cols-4 gap-6 md:gap-8">
          <div className="lg:col-span-3">
            {/* Category Filter for Healthcare Products */}
            {activeTab === 'healthcare' && (
              <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 md:px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all text-sm md:text-base ${
                      selectedCategory === cat
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
            
            {/* Medicines Section */}
            {activeTab === 'medicines' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                {filteredMedicines.map(medicine => (
                  <div key={medicine._id || medicine.id} className="modern-card p-4 md:p-5 card-hover animate-fadeIn">
                    <div className="flex items-start justify-between mb-3">
                      <div className="text-3xl md:text-4xl">💊</div>
                      {medicine.urgent && (
                        <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-semibold animate-pulse-slow">
                          ⚡ URGENT
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-base md:text-lg text-gray-800 mb-2">{medicine.name}</h3>
                    <p className="text-xs md:text-sm text-gray-600 mb-3 h-10">{medicine.description}</p>
                    {medicine.stock && (
                      <p className="text-xs text-gray-500 mb-2">Stock: {medicine.stock}</p>
                    )}
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <p className="text-xl md:text-2xl font-bold text-emerald-600">₹{medicine.price}</p>
                      <button
                        onClick={() => addToCart(medicine)}
                        className="bg-gradient-to-r from-emerald-500 to-emerald-600 text-white px-3 md:px-4 py-2 rounded-lg font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all flex items-center gap-1 text-sm md:text-base"
                      >
                        🛒 Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Healthcare Products Section */}
            {activeTab === 'healthcare' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                {filteredProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>

          {/* Shopping Cart */}
          <div className="lg:col-span-1">
            <div className="glass-effect p-6 rounded-2xl shadow-xl sticky top-4 border-2 border-emerald-200">
              {/* Cart Header with Icon */}
              <div className="text-center mb-4">
                <div className="text-7xl mb-2 animate-float">🛍️</div>
                <h2 className="text-2xl font-bold gradient-text">Shopping Cart</h2>
                {cart.length > 0 && (
                  <span className="inline-block bg-gradient-to-r from-red-500 to-pink-500 text-white text-sm px-3 py-1 rounded-full mt-2 font-semibold">
                    {cart.length} {cart.length === 1 ? 'Item' : 'Items'}
                  </span>
                )}
              </div>
              
              {cart.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-8xl mb-4 opacity-50">🛒</div>
                  <p className="text-gray-500 font-medium">Your cart is empty</p>
                  <p className="text-gray-400 text-sm mt-2">Add items to get started!</p>
                </div>
              ) : (
                <>
                  <div className="max-h-96 overflow-y-auto mb-4 space-y-3">
                    {cart.map(item => (
                      <div key={item.key} className="bg-gradient-to-r from-emerald-50 to-cyan-50 p-4 rounded-xl border border-emerald-200 hover:shadow-md transition-all">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-bold text-gray-800 text-sm">{item.name}</h4>
                          <button
                            onClick={() => removeFromCart(item.key)}
                            className="text-red-500 hover:text-red-700 transition-all"
                          >
                            <span className="text-xl">❌</span>
                          </button>
                        </div>
                        {item.selectedSize && (
                          <p className="text-xs text-gray-600 mb-2 bg-white px-2 py-1 rounded inline-block">
                            {item.selectedSize.size} - {item.selectedSize.volume}
                          </p>
                        )}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center gap-2 bg-white rounded-lg p-1">
                            <button
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              className="w-8 h-8 bg-gradient-to-r from-red-400 to-red-500 text-white hover:from-red-500 hover:to-red-600 rounded-lg font-bold transition-all"
                            >
                              −
                            </button>
                            <span className="font-bold w-10 text-center text-gray-800">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              className="w-8 h-8 bg-gradient-to-r from-emerald-400 to-emerald-500 text-white hover:from-emerald-500 hover:to-emerald-600 rounded-lg font-bold transition-all"
                            >
                              +
                            </button>
                          </div>
                          <p className="text-emerald-600 font-bold text-lg">
                            ₹{item.price * item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="bg-gradient-to-r from-emerald-100 to-cyan-100 p-4 rounded-xl border-2 border-emerald-300">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-bold text-gray-700">Total Amount:</span>
                      <span className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent">₹{total}</span>
                    </div>
                    <button
                      onClick={placeOrder}
                      disabled={loading}
                      className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-white py-3 rounded-xl font-bold text-lg hover:from-emerald-600 hover:to-cyan-600 transition-all shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {loading ? '⏳ Processing...' : '✅ Proceed to Checkout'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pharmacy;
