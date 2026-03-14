import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { showToast } from '../utils/toast';
import { Plus, Package, MapPin, CheckCircle2, TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Adjustments = () => {
  const navigate = useNavigate();
  const [adjustments, setAdjustments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'positive' | 'negative'

  const fetchAdjustments = async () => {
    try {
      const res = await api.get('/inventory');
      const adjs = res.data.data.filter(t => t.type === 'Adjustment');
      setAdjustments(adjs);
    } catch {
      showToast.error('Failed to load adjustments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAdjustments(); }, []);

  const totalPositive = adjustments.filter(a => a.quantity > 0).reduce((sum, a) => sum + a.quantity, 0);
  const totalNegative = adjustments.filter(a => a.quantity < 0).reduce((sum, a) => sum + Math.abs(a.quantity), 0);
  const netEffect = totalPositive - totalNegative;

  const filtered = adjustments.filter(a => {
    if (filter === 'positive') return a.quantity > 0;
    if (filter === 'negative') return a.quantity < 0;
    return true;
  });

  if (loading) return <div className="p-8 text-center text-gray-400">Loading Adjustments...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <TrendingUp size={22} className="text-purple-500" /> Stock Adjustments
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Correct stock mismatches from physical counts.</p>
        </div>
        <button onClick={() => navigate('/operations/adjustments')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Adjustment
        </button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-green-100 dark:bg-green-900/30">
            <TrendingUp size={22} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Added</p>
            <p className="text-2xl font-bold text-green-600">+{totalPositive}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-red-100 dark:bg-red-900/30">
            <TrendingDown size={22} className="text-red-500" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Removed</p>
            <p className="text-2xl font-bold text-red-500">-{totalNegative}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-4">
          <div className={`p-3 rounded-xl ${netEffect >= 0 ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-orange-100 dark:bg-orange-900/30'}`}>
            <Minus size={22} className={netEffect >= 0 ? 'text-blue-600' : 'text-orange-500'} />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Net Effect</p>
            <p className={`text-2xl font-bold ${netEffect >= 0 ? 'text-blue-600' : 'text-orange-500'}`}>{netEffect >= 0 ? '+' : ''}{netEffect}</p>
          </div>
        </div>
      </div>

      <div className="card">
        {/* Filter bar */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3 flex-wrap">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Filter:</span>
          {['all', 'positive', 'negative'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors capitalize ${
                filter === f
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {f === 'all' ? 'All' : f === 'positive' ? '▲ Positive' : '▼ Negative'}
            </button>
          ))}
          <span className="ml-auto text-sm text-gray-400">{filtered.length} record{filtered.length !== 1 ? 's' : ''}</span>
        </div>

        {adjustments.length === 0 ? (
          <div className="p-12 text-center">
            <AlertTriangle size={40} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-gray-500 dark:text-gray-400 mb-4">No stock adjustments logged yet.</p>
            <button onClick={() => navigate('/operations/adjustments')} className="btn-primary inline-flex items-center gap-2">
              <Plus size={16} /> Create First Adjustment
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No {filter} adjustments found.</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {filtered.map(a => {
              const isPositive = a.quantity > 0;
              return (
                <div key={a._id} className="px-6 py-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-dark-900/30 transition-colors">
                  <div className={`p-2.5 rounded-xl ${isPositive ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                    {isPositive
                      ? <TrendingUp size={18} className="text-green-600" />
                      : <TrendingDown size={18} className="text-red-500" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center font-semibold text-gray-900 dark:text-white text-sm">
                        <Package size={13} className="mr-1 text-gray-400" />
                        {a.product?.name || 'Unknown Product'}
                      </div>
                      {a.product?.sku && (
                        <span className="text-[10px] font-mono text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">
                          {a.product.sku}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                      {a.destinationLocation && (
                        <span className="flex items-center gap-1"><MapPin size={10} />{a.destinationLocation.name}</span>
                      )}
                      <span>{new Date(a.createdAt).toLocaleString()}</span>
                      {a.performedBy?.username && <span>by {a.performedBy.username}</span>}
                    </div>
                    {a.notes && <p className="mt-1 text-xs italic text-gray-400 dark:text-gray-500">"{a.notes}"</p>}
                  </div>
                  <div className={`text-right font-bold text-xl ${isPositive ? 'text-green-600' : 'text-red-500'}`}>
                    {isPositive ? '+' : ''}{a.quantity}
                    <p className="text-xs font-normal text-gray-400">units</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full">
                      {a.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Adjustments;
