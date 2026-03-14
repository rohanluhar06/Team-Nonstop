import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Edit2, Trash2, Search, Phone, Mail, MapPin, User, FileText, Building2 } from 'lucide-react';
import { showToast } from '../utils/toast';

const emptyForm = { name: '', contactPerson: '', email: '', phone: '', address: '', gstin: '', notes: '' };

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [viewSupplier, setViewSupplier] = useState(null);

  useEffect(() => { fetchSuppliers(); }, []);

  const fetchSuppliers = async (search = '') => {
    setLoading(true);
    try {
      const res = await api.get('/suppliers', { params: search ? { search } : {} });
      setSuppliers(res.data.data);
    } catch (err) {
      showToast.error('Failed to load suppliers');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    fetchSuppliers(e.target.value);
  };

  const openModal = (supplier = null) => {
    if (supplier) {
      setEditId(supplier._id);
      setFormData({
        name: supplier.name || '',
        contactPerson: supplier.contactPerson || '',
        email: supplier.email || '',
        phone: supplier.phone || '',
        address: supplier.address || '',
        gstin: supplier.gstin || '',
        notes: supplier.notes || '',
      });
    } else {
      setEditId(null);
      setFormData(emptyForm);
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/suppliers/${editId}`, formData);
        showToast.success('Supplier updated');
      } else {
        await api.post('/suppliers', formData);
        showToast.success('Supplier added');
      }
      setShowModal(false);
      fetchSuppliers(searchTerm);
    } catch (err) {
      showToast.error(err.response?.data?.error || 'Error saving supplier');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this supplier?')) return;
    try {
      await api.delete(`/suppliers/${id}`);
      showToast.success('Supplier removed');
      fetchSuppliers(searchTerm);
    } catch {
      showToast.error('Failed to remove supplier');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Suppliers</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your vendor and supplier contacts.</p>
        </div>
        <button onClick={() => openModal()} className="btn-primary flex items-center">
          <Plus size={18} className="mr-2" /> Add Supplier
        </button>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, phone..."
              className="input-field pl-9"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
          <span className="text-sm text-gray-400 dark:text-gray-500">{suppliers.length} supplier{suppliers.length !== 1 ? 's' : ''}</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-400 dark:text-gray-500">Loading...</div>
        ) : suppliers.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 size={40} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400">No suppliers found. Add your first supplier to get started.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {suppliers.map(s => (
              <div key={s._id} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-3 hover:bg-gray-50 dark:hover:bg-dark-900/40 transition-colors group">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900 dark:text-white">{s.name}</p>
                    {s.gstin && (
                      <span className="hidden sm:inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800">
                        GST: {s.gstin}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
                    {s.contactPerson && (
                      <span className="flex items-center gap-1"><User size={11} /> {s.contactPerson}</span>
                    )}
                    {s.phone && (
                      <span className="flex items-center gap-1"><Phone size={11} /> {s.phone}</span>
                    )}
                    {s.email && (
                      <span className="flex items-center gap-1"><Mail size={11} /> {s.email}</span>
                    )}
                    {s.address && (
                      <span className="flex items-center gap-1"><MapPin size={11} /> {s.address}</span>
                    )}
                  </div>
                  {s.notes && (
                    <p className="mt-1 text-xs text-gray-400 dark:text-gray-500 italic flex items-start gap-1"><FileText size={11} className="mt-0.5 shrink-0" /> {s.notes}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openModal(s)}
                    className="p-2 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                    title="Edit supplier"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(s._id)}
                    className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    title="Remove supplier"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-dark-800 rounded-xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">{editId ? 'Edit Supplier' : 'Add New Supplier'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-2xl leading-none">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Supplier Name *</label>
                <input required type="text" className="input-field" placeholder="e.g. Ratan Steel Co." value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contact Person</label>
                  <input type="text" className="input-field" placeholder="e.g. Rajesh Kumar" value={formData.contactPerson} onChange={e => setFormData({ ...formData, contactPerson: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                  <input type="text" className="input-field" placeholder="+91 98765 43210" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                  <input type="email" className="input-field" placeholder="supplier@example.com" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">GSTIN</label>
                  <input type="text" className="input-field" placeholder="22AAAAA0000A1Z5" value={formData.gstin} onChange={e => setFormData({ ...formData, gstin: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                <input type="text" className="input-field" placeholder="Street, City, State, PIN" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</label>
                <textarea rows={2} className="input-field resize-none" placeholder="Any additional notes..." value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} />
              </div>
              <div className="pt-2 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">{editId ? 'Update Supplier' : 'Add Supplier'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Suppliers;
