import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';

const Operations = () => {
  const { type } = useParams(); // receipts, deliveries, transfers, adjustments
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = location.state || {};
  
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    product: '',
    quantity: '',
    partyName: '',
    sourceLocation: '',
    destinationLocation: '',
    notes: '',
    countedQuantity: ''
  });

  const titleMap = {
    receipts: 'Create Receipt (Incoming)',
    deliveries: 'Create Delivery Order (Outgoing)',
    transfers: 'Internal Transfer',
    adjustments: 'Inventory Adjustment'
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, whRes, supRes] = await Promise.all([
          api.get('/products'),
          api.get('/warehouses'),
          api.get('/suppliers').catch(() => ({ data: { data: [] } }))
        ]);
        setProducts(prodRes.data.data);
        setWarehouses(whRes.data.data);
        setSuppliers(supRes.data.data || []);
      } catch (error) {
        console.error('Error fetching valid entities:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // Reset form when type changes, but apply prefill state if available via Router Link
    setFormData({ 
      product: prefill.productId || '', 
      quantity: prefill.quantity || '', 
      partyName: '', 
      sourceLocation: '', 
      destinationLocation: '', 
      notes: '', 
      countedQuantity: '' 
    });
  }, [type]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Strip empty strings to prevent Mongoose ObjectId CastErrors
      const cleanedPayload = Object.fromEntries(
        Object.entries(formData).filter(([_, v]) => v !== "")
      );

      if (type === 'adjustments') {
        await api.post('/inventory/adjustments', cleanedPayload);
      } else if (type === 'transfers') {
        await api.post('/inventory/transfers', cleanedPayload);
      } else if (type === 'deliveries') {
        await api.post('/inventory/deliveries', cleanedPayload);
      } else {
        await api.post('/inventory/receipts', cleanedPayload);
      }
      alert('Operation successful!');
      navigate('/');
    } catch (error) {
      alert('Operation failed: ' + (error.response?.data?.error || error.message));
    }
  };

  if (loading) return <div className="text-center p-8">Loading form data...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{titleMap[type] || 'Unknown Operation'}</h2>
      
      <div className="card shadow-sm border border-gray-100 dark:border-gray-700">
        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Select Product</label>
            <select required className="input-field" value={formData.product} onChange={e => setFormData({...formData, product: e.target.value})}>
              <option value="" disabled>--- Select a Product ---</option>
              {products.map(p => (
                <option key={p._id} value={p._id}>{p.name} (SKU: {p.sku}) - Stock: {p.stock}</option>
              ))}
            </select>
          </div>

          {type === 'adjustments' ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Counted Quantity</label>
              <input required type="number" min="0" className="input-field" value={formData.countedQuantity} onChange={e => setFormData({...formData, countedQuantity: e.target.value})} placeholder="Actual count in warehouse" />
            </div>
          ) : (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Quantity</label>
              <input required type="number" min="1" className="input-field" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} placeholder="e.g. 10" />
            </div>
          )}

          {(type === 'transfers' || type === 'deliveries') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Source Location</label>
              <select required className="input-field" value={formData.sourceLocation} onChange={e => setFormData({...formData, sourceLocation: e.target.value})}>
                <option value="" disabled>--- Select Source Warehouse ---</option>
                {warehouses.map(w => <option key={w._id} value={w._id}>{w.name}</option>)}
              </select>
            </div>
          )}

          {(type === 'transfers' || type === 'receipts' || type === 'adjustments') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Destination / Warehouse</label>
              <select required className="input-field" value={formData.destinationLocation} onChange={e => setFormData({...formData, destinationLocation: e.target.value})}>
                <option value="" disabled>--- Select Destination Warehouse ---</option>
                {warehouses.map(w => <option key={w._id} value={w._id}>{w.name}</option>)}
              </select>
            </div>
          )}

          {type === 'receipts' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                Vendor / Supplier <span className="text-gray-400">(Optional)</span>
              </label>
              <select className="input-field" value={formData.partyName} onChange={e => setFormData({...formData, partyName: e.target.value})}>
                <option value="">--- Select Supplier ---</option>
                {suppliers.map(s => (
                  <option key={s._id} value={s.name}>
                    {s.name}{s.contactPerson ? ` · ${s.contactPerson}` : ''}{s.phone ? ` · ${s.phone}` : ''}
                  </option>
                ))}
              </select>
              {suppliers.length === 0 && (
                <p className="text-xs text-orange-500 mt-1">No suppliers yet. <a href="/suppliers" className="underline">Add a supplier</a> first.</p>
              )}
            </div>
          )}

          {type === 'deliveries' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                Customer Name (Optional)
              </label>
              <input type="text" className="input-field" value={formData.partyName} onChange={e => setFormData({...formData, partyName: e.target.value})} placeholder="e.g. John Doe" />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Notes / Reference (Optional)</label>
            <textarea className="input-field resize-none focus:ring-primary-500" rows="3" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="Enter any specific notes..." />
          </div>

          <div className="pt-4">
            <button type="submit" className="w-full btn-primary text-lg font-medium py-3">Validate & Process</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Operations;
