import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Edit2, Trash2, MapPin } from 'lucide-react';
import { showToast } from '../utils/toast';

const Warehouses = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', location: '', description: '' });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/warehouses');
      setWarehouses(res.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      showToast.error('Failed to load warehouses');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (wh = null) => {
    if (wh) {
      setEditId(wh._id);
      setFormData({ name: wh.name, location: wh.location, description: wh.description || '' });
    } else {
      setEditId(null);
      setFormData({ name: '', location: '', description: '' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/warehouses/${editId}`, formData);
        showToast.success('Warehouse updated successfully');
      } else {
        await api.post('/warehouses', formData);
        showToast.success('Warehouse added successfully');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      console.error('Error saving warehouse:', error);
      showToast.error(error.response?.data?.error || 'Error saving warehouse');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this warehouse?')) {
      try {
        await api.delete(`/warehouses/${id}`);
        showToast.success('Warehouse deleted');
        fetchData();
      } catch (error) {
        console.error('Error deleting warehouse:', error);
        showToast.error('Failed to delete warehouse');
      }
    }
  };

  if (loading) return <div className="text-center p-8">Loading warehouses...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Warehouses</h2>
        <button onClick={() => handleOpenModal()} className="btn-primary flex items-center">
          <Plus size={18} className="mr-2" /> Add Warehouse
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {warehouses.map((wh) => (
          <div key={wh._id} className="card p-6 flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary-600 transition-colors">{wh.name}</h3>
                <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleOpenModal(wh)} className="text-gray-400 dark:text-gray-500 hover:text-primary-600 transition-colors">
                    <Edit2 size={16} />
                  </button>
                  <button onClick={() => handleDelete(wh._id)} className="text-gray-400 dark:text-gray-500 hover:text-red-600 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-300 mb-2">
                <MapPin size={16} className="mr-2 text-gray-400 dark:text-gray-500" />
                {wh.location}
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 mt-4 line-clamp-2">
                {wh.description || 'No description provided.'}
              </p>
            </div>
          </div>
        ))}
        {warehouses.length === 0 && (
          <div className="col-span-full text-center p-8 text-gray-500 dark:text-gray-400 dark:text-gray-500 card">
            No warehouses found. Click "Add Warehouse" to create one.
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-dark-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">{editId ? 'Edit Warehouse' : 'Add New Warehouse'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:text-gray-300">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Warehouse Name</label>
                <input required type="text" name="name" className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Location</label>
                <input required type="text" name="location" className="input-field" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Description</label>
                <textarea rows="3" name="description" className="input-field resize-none" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Warehouse</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Warehouses;
