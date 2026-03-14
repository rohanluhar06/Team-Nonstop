import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { Clock, Search, CheckCircle2, CircleDashed, FileEdit, ArrowRight, ShieldCheck, Download, FileText } from 'lucide-react';
import { downloadCSV, generateReceiptPDF } from '../utils/exportUtils';

const typeIcons = { Receipt: '📦', Delivery: '🚚', Transfer: '🔁', Adjustment: '⚙️' };

const History = () => {
  const { user } = useContext(AuthContext);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [warehouses, setWarehouses] = useState([]);

  const fetchTransactionsAndLocations = async () => {
    try {
      const [transRes, whRes] = await Promise.all([
        api.get('/inventory'),
        api.get('/warehouses').catch(() => ({ data: { data: [] } }))
      ]);
      setTransactions(transRes.data.data);
      setWarehouses(whRes.data.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactionsAndLocations();
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.put(`/inventory/${id}/status`, { status: newStatus });
      fetchTransactionsAndLocations(); // Refresh data
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error updating status: ' + (error.response?.data?.error || error.message));
    }
  };

  const filteredHistory = transactions.filter(t => {
    const matchesSearch = t.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.partyName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter ? t.type === typeFilter : true;
    const matchesStatus = statusFilter ? t.status === statusFilter : true;
    
    // Check if the transaction involves the selected location
    let matchesLocation = true;
    if (locationFilter) {
      const sourceMatch = t.sourceLocation?._id === locationFilter;
      const destMatch = t.destinationLocation?._id === locationFilter;
      matchesLocation = sourceMatch || destMatch;
    }
    
    return matchesSearch && matchesType && matchesStatus && matchesLocation;
  });

  const handleExportLedger = () => {
    const exportData = filteredHistory.map(t => ({
      Date: new Date(t.createdAt).toLocaleString(),
      Type: t.type,
      Product: t.product?.name,
      Quantity: t.quantity,
      Party: t.partyName || '-',
      From: t.sourceLocation?.name || '-',
      To: t.destinationLocation?.name || '-',
      Status: t.status,
      'Performed By': t.performedBy?.username,
      'Approved By': t.approvedBy?.username || '-'
    }));
    downloadCSV(exportData, `Inventory_Ledger_${new Date().toLocaleDateString().replace(/\//g, '-')}`);
  };

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="flex justify-between items-center">
        <div className="h-8 bg-gray-200 rounded w-1/4"></div>
      </div>
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <div className="h-10 bg-gray-100 dark:bg-gray-800 rounded w-1/2"></div>
        </div>
        <div className="divide-y divide-gray-100">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="px-6 py-4 flex space-x-4 items-center">
              <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/6"></div>
              <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/6"></div>
              <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-2/6"></div>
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
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Stock History / Ledger</h2>
        <button onClick={handleExportLedger} className="btn-secondary flex items-center bg-white dark:bg-dark-800 shadow-sm">
          <Download size={18} className="mr-2 text-primary-600" /> Export Ledger (CSV)
        </button>
      </div>

      <div className="card">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-white dark:bg-dark-800 rounded-t-xl flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-1/3">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400 dark:text-gray-500">
              <Search size={18} />
            </span>
            <input 
              type="text" 
              placeholder="Search product or party..." 
              className="input-field pl-10 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <select 
              className="input-field py-2 text-sm max-w-[150px]"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="Receipt">Receipts</option>
              <option value="Delivery">Deliveries</option>
              <option value="Transfer">Internal Transfers</option>
              <option value="Adjustment">Adjustments</option>
            </select>
            
            <select 
              className="input-field py-2 text-sm max-w-[140px]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="Draft">Draft</option>
              <option value="Ready">Ready</option>
              <option value="Done">Done</option>
              <option value="Cancelled">Cancelled</option>
            </select>
            
            <select 
              className="input-field py-2 text-sm max-w-[160px]"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            >
              <option value="">All Locations</option>
              {warehouses.map(wh => (
                <option key={wh._id} value={wh._id}>{wh.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-dark-900 text-gray-500 dark:text-gray-400 dark:text-gray-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Product</th>
                <th className="px-6 py-4 font-medium">Qty</th>
                <th className="px-6 py-4 font-medium">Party</th>
                <th className="px-6 py-4 font-medium">Location</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredHistory.map((t) => (
                <tr 
                  key={t._id} 
                  className="hover:bg-primary-50/50 cursor-pointer transition-colors"
                  onClick={() => window.location.href = `/operation/${t._id}`}
                >
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400 dark:text-gray-500 whitespace-nowrap">
                    <Clock size={14} className="inline mr-1 mb-0.5" />
                    {new Date(t.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      t.type === 'Receipt' ? 'bg-blue-100 text-blue-800' :
                      t.type === 'Delivery' ? 'bg-orange-100 text-orange-800' :
                      t.type === 'Transfer' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100'
                    }`}>
                      <span className="mr-1">{typeIcons[t.type]}</span> {t.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{t.product?.name || 'Unknown'}</td>
                  <td className="px-6 py-4 font-bold text-gray-700 dark:text-gray-200">{t.quantity}</td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400 dark:text-gray-500">{t.partyName || '-'}</td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400 dark:text-gray-500 text-xs text-nowrap">
                    {t.type !== 'Receipt' && t.type !== 'Adjustment' && (
                      <div className="text-red-500">From: {t.sourceLocation?.name || '-'}</div>
                    )}
                    {(t.type === 'Receipt' || t.type === 'Adjustment' || t.type === 'Transfer') && (
                      <div className="text-green-600">To: {t.destinationLocation?.name || '-'}</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {t.status === 'Cancelled' ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">Cancelled</span>
                    ) : t.status === 'Done' && t.type === 'Adjustment' ? (
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded border bg-green-50 text-green-700 border-green-300 font-bold text-xs"><CheckCircle2 size={14}/> <span>Instantly Done</span></span>
                    ) : (
                      <div className="flex items-center space-x-1.5 text-xs font-medium">
                        <div className={`flex items-center px-2 py-1 rounded-full transition-colors ${t.status === 'Draft' ? 'bg-gray-200 text-gray-800 dark:text-gray-100 shadow-sm' : t.status === 'Ready' || t.status === 'Done' ? 'text-gray-400 dark:text-gray-500' : 'text-gray-400 dark:text-gray-500'}`}>
                          <FileEdit size={12} className="mr-1" /> Draft
                        </div>
                        <ArrowRight size={12} className={t.status === 'Ready' || t.status === 'Done' ? 'text-blue-400' : 'text-gray-300'} />
                        <div className={`flex items-center px-2 py-1 rounded-full transition-colors ${t.status === 'Ready' ? 'bg-blue-100 text-blue-700 shadow-sm' : t.status === 'Done' ? 'text-gray-400 dark:text-gray-500' : 'text-gray-400 dark:text-gray-500'}`}>
                          <CircleDashed size={12} className="mr-1" /> Ready
                        </div>
                        <ArrowRight size={12} className={t.status === 'Done' ? 'text-green-400' : 'text-gray-300'} />
                      <div className={`flex items-center px-2 py-1 rounded-full transition-colors ${t.status === 'Done' ? 'bg-green-100 text-green-700 shadow-sm border border-green-200' : 'text-gray-400 dark:text-gray-500'}`}>
                          <CheckCircle2 size={12} className="mr-1" /> Done
                        </div>
                      </div>
                    )}
                    {t.status === 'Done' && t.approvedBy && (
                      <div className="mt-1 flex items-center text-[10px] text-gray-400 dark:text-gray-500" title={`Approved on ${new Date(t.approvedAt).toLocaleString()}`}>
                        <ShieldCheck size={11} className="mr-0.5 text-green-500" />
                        Approved by {t.approvedBy.username}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {filteredHistory.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400 dark:text-gray-500">No history found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default History;
