import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Edit2, Trash2, Search, Download, FileJson } from 'lucide-react';
import { downloadCSV, generatePDFReport } from '../utils/exportUtils';
import { showToast } from '../utils/toast';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [activeTab, setActiveTab] = useState('products'); // products, categories, reorder
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', sku: '', category: '', unit: 'pcs', warehouse: '', unitCost: 0, reorderLevel: 0 });
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, whRes] = await Promise.all([
        api.get('/products'),
        api.get('/warehouses')
      ]);
      setProducts(prodRes.data.data);
      setWarehouses(whRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      showToast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (product = null) => {
    if (product) {
      setEditId(product._id);
      setFormData({
        name: product.name,
        sku: product.sku,
        category: product.category,
        unit: product.unit,
        warehouse: product.warehouse?._id || '',
        unitCost: product.unitCost || 0,
        reorderLevel: product.reorderLevel || 0
      });
    } else {
      setEditId(null);
      setFormData({ name: '', sku: '', category: '', unit: 'pcs', warehouse: warehouses[0]?._id || '', unitCost: 0, reorderLevel: 0 });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/products/${editId}`, formData);
        showToast.success('Product updated successfully');
      } else {
        await api.post('/products', formData);
        showToast.success('Product added successfully');
      }
      setShowModal(false);
      fetchData();
    } catch (error) {
      console.error('Error saving product:', error);
      showToast.error(error.response?.data?.error || 'Error saving product');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/products/${id}`);
        showToast.success('Product deleted');
        fetchData();
      } catch (error) {
        console.error('Error deleting product:', error);
        showToast.error('Failed to delete product');
      }
    }
  };

  const categories = [...new Set(products.map(p => p.category))];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.sku.toLowerCase().includes(searchTerm.toLowerCase()) || p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter ? p.category === categoryFilter : true;
    return matchesSearch && matchesCategory;
  });

  const handleUpdateReorder = async (id, newLevel) => {
    try {
      await api.put(`/products/${id}`, { reorderLevel: Number(newLevel) });
      showToast.success('Reorder level updated');
      fetchData();
    } catch (error) {
      showToast.error('Failed to update reorder level');
    }
  };

  const handleExportCSV = () => {
    const exportData = filteredProducts.map(p => ({
      SKU: p.sku,
      Name: p.name,
      Category: p.category,
      Stock: p.stock,
      Unit: p.unit,
      Cost: p.unitCost,
      'Total Value': p.inventoryValue,
      Warehouse: p.warehouse?.name || 'Unassigned'
    }));
    downloadCSV(exportData, `Stock_Report_${new Date().toISOString().split('T')[0]}`);
  };

  const handleExportPDF = () => {
    const headers = ['SKU', 'Name', 'Category', 'Stock', 'Unit Cost', 'Total Value', 'Warehouse'];
    const body = filteredProducts.map(p => [
      p.sku,
      p.name,
      p.category,
      `${p.stock} ${p.unit}`,
      `₹${p.unitCost?.toLocaleString()}`,
      `₹${p.inventoryValue?.toLocaleString()}`,
      p.warehouse?.name || 'N/A'
    ]);
    generatePDFReport('Inventory Stock Report', headers, body, `Inventory_Report_${new Date().toISOString().split('T')[0]}`);
  };

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
        <div className="h-10 bg-gray-200 rounded w-32"></div>
      </div>
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="h-10 bg-gray-100 dark:bg-gray-800 rounded w-1/2"></div>
        </div>
        <div className="divide-y divide-gray-100">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="px-6 py-4 flex space-x-4 items-center">
              <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/6"></div>
              <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-2/6"></div>
              <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/6"></div>
              <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/6"></div>
              <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/6"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Products List</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={handleExportCSV} className="btn-secondary flex items-center bg-white dark:bg-dark-800">
            <Download size={18} className="mr-2 text-green-600" /> Export CSV
          </button>
          <button onClick={handleExportPDF} className="btn-secondary flex items-center bg-white dark:bg-dark-800">
            <FileJson size={18} className="mr-2 text-red-500" /> Export PDF
          </button>
          <button onClick={() => handleOpenModal()} className="btn-primary flex items-center ml-2">
            <Plus size={18} className="mr-2" /> Add Product
          </button>
        </div>
      </div>
      <div className="card">
        <div className="flex space-x-4 border-b border-gray-100 dark:border-gray-700 px-4 pt-4">
          <button 
            className={`pb-2 px-2 text-sm font-medium ${activeTab === 'products' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 dark:text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:text-gray-200'}`}
            onClick={() => setActiveTab('products')}
          >
            All Products
          </button>
          <button 
            className={`pb-2 px-2 text-sm font-medium ${activeTab === 'categories' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 dark:text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:text-gray-200'}`}
            onClick={() => setActiveTab('categories')}
          >
            Categories
          </button>
          <button 
            className={`pb-2 px-2 text-sm font-medium ${activeTab === 'reorder' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 dark:text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:text-gray-200'}`}
            onClick={() => setActiveTab('reorder')}
          >
            Reordering Rules
          </button>
        </div>

        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full max-w-sm">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 dark:text-gray-500">
              <Search size={18} />
            </span>
            <input 
              type="text" 
              placeholder="Search by name or SKU..." 
              className="input-field pl-10 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {activeTab === 'products' && (
            <select
              className="input-field w-full sm:w-auto"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          )}
        </div>

        {activeTab === 'products' && (

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-dark-900 text-gray-500 dark:text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">SKU</th>
                <th className="px-6 py-4 font-medium">Name</th>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Stock</th>
                <th className="px-6 py-4 font-medium">Unit Cost</th>
                <th className="px-6 py-4 font-medium">Total Value</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredProducts.map((product) => (
                <tr key={product._id} className="hover:bg-gray-50 dark:bg-dark-900/50 transition-colors">
                  <td className="px-6 py-4 font-mono text-gray-500 dark:text-gray-400 dark:text-gray-500">{product.sku}</td>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{product.name}</td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400 dark:text-gray-500">{product.category}</td>
                  <td className="px-6 py-4 font-bold text-gray-700 dark:text-gray-200">{product.stock} <span className="text-xs font-normal text-gray-400 dark:text-gray-500">{product.unit}</span></td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400 dark:text-gray-500">₹{product.unitCost?.toLocaleString()}</td>
                  <td className="px-6 py-4 font-medium text-green-700">₹{product.inventoryValue?.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    {product.stock === 0 ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 shadow-sm border border-red-200">
                        🔴 Out of Stock
                      </span>
                    ) : product.stock <= product.reorderLevel ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 shadow-sm border border-orange-200">
                        🟠 Low Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 shadow-sm border border-green-200">
                        🟢 In Stock
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right space-x-3 text-gray-400 dark:text-gray-500">
                    <button onClick={() => handleOpenModal(product)} className="hover:text-primary-600 transition-colors">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(product._id)} className="hover:text-red-600 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400 dark:text-gray-500">No products found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        )}

        {activeTab === 'categories' && (
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {categories.map(cat => (
                <div key={cat} className="card p-4 border border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-dark-900/50">
                  <div className="font-medium text-gray-800 dark:text-gray-100">{cat}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 bg-white dark:bg-dark-800 px-2 py-1 rounded shadow-sm">
                    {products.filter(p => p.category === cat).length} items
                  </div>
                </div>
              ))}
              {categories.length === 0 && <p className="text-gray-500 dark:text-gray-400 dark:text-gray-500 col-span-3 text-center py-8">No categories found.</p>}
            </div>
          </div>
        )}

        {activeTab === 'reorder' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-dark-900 text-gray-500 dark:text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">SKU</th>
                  <th className="px-6 py-4 font-medium">Product</th>
                  <th className="px-6 py-4 font-medium">Current Stock</th>
                  <th className="px-6 py-4 font-medium min-w-[200px]">Reorder Minimum Level</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredProducts.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50 dark:bg-dark-900/50 transition-colors">
                    <td className="px-6 py-4 font-mono text-gray-500 dark:text-gray-400 dark:text-gray-500">{p.sku}</td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{p.name}</td>
                    <td className="px-6 py-4 font-bold text-gray-700 dark:text-gray-200">{p.stock}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <input 
                          type="number" 
                          min="0"
                          title="Press Enter to save"
                          className="input-field py-1 px-2 w-24 text-center" 
                          defaultValue={p.reorderLevel}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleUpdateReorder(p._id, e.target.value);
                          }}
                          onBlur={(e) => {
                            if (Number(e.target.value) !== p.reorderLevel) handleUpdateReorder(p._id, e.target.value);
                          }}
                        />
                        <span className="text-xs text-gray-400 dark:text-gray-500">units</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {p.stock <= p.reorderLevel ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-800">
                          ATTENTION
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-green-100 text-green-800">
                          HEALTHY
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400 dark:text-gray-500">No products match your search.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal form */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-dark-800 rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">{editId ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:text-gray-300">×</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Product Name</label>
                <input required type="text" name="name" className="input-field" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">SKU / Code</label>
                <input required type="text" name="sku" className="input-field" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Category</label>
                  <input required type="text" name="category" className="input-field" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Unit</label>
                  <input required type="text" name="unit" className="input-field" value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Unit Cost (₹)</label>
                  <input required type="number" min="0" name="unitCost" className="input-field" value={formData.unitCost} onChange={e => setFormData({...formData, unitCost: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Reorder Level</label>
                  <input required type="number" min="0" name="reorderLevel" className="input-field" value={formData.reorderLevel} onChange={e => setFormData({...formData, reorderLevel: Number(e.target.value)})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Default Warehouse</label>
                <select required name="warehouse" className="input-field" value={formData.warehouse} onChange={e => setFormData({...formData, warehouse: e.target.value})}>
                  <option value="" disabled>Select a warehouse</option>
                  {warehouses.map(wh => (
                    <option key={wh._id} value={wh._id}>{wh.name}</option>
                  ))}
                </select>
              </div>
              <div className="pt-4 flex justify-end space-x-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
