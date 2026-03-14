import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Users, Plus, Edit2, Trash2, Mail, MapPin, User as UserIcon } from 'lucide-react';

const Staff = () => {
  const [users, setUsers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const [formData, setFormData] = useState({
    _id: '',
    username: '',
    email: '',
    password: '',
    role: 'Warehouse Staff',
    warehouse: ''
  });

  const fetchData = async () => {
    try {
      const [usersRes, whRes] = await Promise.all([
        api.get('/users'),
        api.get('/warehouses')
      ]);
      setUsers(usersRes.data.data);
      setWarehouses(whRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOpenModal = (user = null) => {
    if (user) {
      setFormData({
        _id: user._id,
        username: user.username,
        email: user.email,
        password: '',
        role: user.role,
        warehouse: user.warehouse?._id || ''
      });
      setIsEditMode(true);
    } else {
      setFormData({
        _id: '',
        username: '',
        email: '',
        password: '',
        role: 'Warehouse Staff',
        warehouse: ''
      });
      setIsEditMode(false);
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditMode) {
        await api.put(`/users/${formData._id}`, formData);
      } else {
        await api.post('/users', formData);
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      alert('Error saving user: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to remove this staff member?')) {
      try {
        await api.delete(`/users/${id}`);
        fetchData();
      } catch (error) {
        alert('Error deleting user');
      }
    }
  };

  if (loading) return <div className="text-center p-8">Loading staff directory...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white dark:bg-dark-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <Users className="mr-3 text-primary-500" size={28} />
            Staff Management
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 mt-1">Manage platform users, roles, and warehouse assignments.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()} 
          className="btn-primary flex items-center px-4 py-2.5 shadow-md shadow-primary-500/20"
        >
          <Plus size={18} className="mr-2" /> Add Staff Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((u) => (
          <div key={u._id} className="bg-white dark:bg-dark-800 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 border border-gray-100 dark:border-gray-700 overflow-hidden relative group">
            <div className={`h-2 ${u.role === 'Inventory Manager' ? 'bg-primary-500' : 'bg-green-500'} w-full`}></div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`p-3 rounded-full ${u.role === 'Inventory Manager' ? 'bg-primary-50 text-primary-600' : 'bg-green-50 text-green-600'}`}>
                    <UserIcon size={24} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate max-w-[150px] sm:max-w-[180px] lg:max-w-[140px] xl:max-w-[180px]" title={u.username}>{u.username}</h3>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1 ${u.role === 'Inventory Manager' ? 'bg-primary-100 text-primary-800' : 'bg-green-100 text-green-800'}`}>
                      {u.role}
                    </span>
                  </div>
                </div>
                
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button onClick={() => handleOpenModal(u)} className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"><Edit2 size={16} /></button>
                   <button onClick={() => handleDelete(u._id)} className="p-1.5 text-gray-400 dark:text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>
              
              <div className="space-y-3 mt-6">
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                  <Mail size={16} className="mr-3 text-gray-400 dark:text-gray-500" />
                  {u.email}
                </div>
                <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                  <MapPin size={16} className="mr-3 text-gray-400 dark:text-gray-500" />
                  {u.role === 'Inventory Manager' ? 'All Locations (Global)' : (u.warehouse?.name || <span className="text-amber-500 italic">No Location Assigned</span>)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-dark-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-dark-900 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">{isEditMode ? 'Edit Staff Member' : 'Add New Staff'}</h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:text-gray-300 p-1">✕</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Username</label>
                <input 
                  type="text" 
                  name="username" 
                  value={formData.username} 
                  onChange={handleChange} 
                  required
                  disabled={isEditMode}
                  className="input-field disabled:bg-gray-100 dark:bg-gray-800 disabled:text-gray-500 dark:text-gray-400 dark:text-gray-500" 
                  placeholder="johndoe"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Email</label>
                <input 
                  type="email" 
                  name="email" 
                  value={formData.email} 
                  onChange={handleChange} 
                  required
                  disabled={isEditMode}
                  className="input-field disabled:bg-gray-100 dark:bg-gray-800 disabled:text-gray-500 dark:text-gray-400 dark:text-gray-500" 
                  placeholder="john@example.com"
                />
              </div>

              {!isEditMode && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Temporary Password</label>
                  <input 
                    type="password" 
                    name="password" 
                    value={formData.password} 
                    onChange={handleChange} 
                    required={!isEditMode}
                    className="input-field" 
                    placeholder="••••••••"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500 mt-1">Staff will use this to securely log in for the first time.</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">System Role</label>
                <select name="role" value={formData.role} onChange={handleChange} className="input-field">
                  <option>Warehouse Staff</option>
                  <option>Inventory Manager</option>
                </select>
              </div>

              {formData.role === 'Warehouse Staff' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Location Assignment (Optional)</label>
                  <select name="warehouse" value={formData.warehouse} onChange={handleChange} className="input-field">
                    <option value="">-- No Location Assigned --</option>
                    {warehouses.map(w => (
                      <option key={w._id} value={w._id}>{w.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-4 flex justify-end space-x-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:bg-dark-900 transition-colors">
                  Cancel
                </button>
                <button type="submit" className="btn-primary px-6 py-2">
                  {isEditMode ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Staff;
