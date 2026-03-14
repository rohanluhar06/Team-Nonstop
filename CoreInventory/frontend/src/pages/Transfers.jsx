import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { showToast } from '../utils/toast';
import { Plus, ArrowRight, ArrowRightLeft, Package, MapPin, CheckCircle2, FileEdit, CircleDashed, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const statusConfig = {
  Draft: { label: 'Draft', icon: FileEdit, color: 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-dark-900' },
  Ready: { label: 'In Transit / Ready', icon: CircleDashed, color: 'border-blue-400 text-blue-800 bg-blue-50/50' },
  Done: { label: 'Completed', icon: CheckCircle2, color: 'border-green-400 text-green-800 bg-green-50/50' },
};

const KanbanCard = ({ t, status, onUpdateStatus }) => (
  <div className="bg-white dark:bg-dark-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow group relative">
    <div className="flex justify-between items-start mb-2">
      <span className="text-xs font-mono text-gray-400">{new Date(t.createdAt).toLocaleDateString()}</span>
      {status !== 'Done' && status !== 'Cancelled' && (
        <button onClick={() => onUpdateStatus(t._id, 'Cancelled')} className="text-gray-200 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all" title="Cancel">
          <XCircle size={15} />
        </button>
      )}
    </div>

    <div className="flex items-center font-semibold text-gray-900 dark:text-white mb-1">
      <Package size={14} className="mr-1 text-indigo-500" />
      {t.product?.name || 'Unknown Product'}
    </div>

    <div className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
      {t.quantity} <span className="text-sm font-normal text-gray-500">units</span>
    </div>

    {/* Transfer route visualization */}
    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-dark-900 rounded-lg px-3 py-2 mb-3">
      <MapPin size={11} className="text-red-400 shrink-0" />
      <span className="truncate font-medium">{t.sourceLocation?.name || '—'}</span>
      <ArrowRight size={12} className="shrink-0 text-gray-400" />
      <MapPin size={11} className="text-green-500 shrink-0" />
      <span className="truncate font-medium">{t.destinationLocation?.name || '—'}</span>
    </div>

    {t.notes && (
      <p className="text-xs italic text-gray-400 dark:text-gray-500 border-l-2 border-gray-200 dark:border-gray-700 pl-2 mb-3">"{t.notes}"</p>
    )}

    <div className="pt-3 border-t border-gray-100 dark:border-gray-700 flex justify-end gap-2">
      {status === 'Draft' && (
        <button onClick={() => onUpdateStatus(t._id, 'Ready')} className="px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 rounded hover:bg-blue-100 flex items-center gap-1">
          Mark Ready <ArrowRight size={11} />
        </button>
      )}
      {status === 'Ready' && (
        <>
          <button onClick={() => onUpdateStatus(t._id, 'Draft')} className="px-3 py-1.5 text-xs font-medium bg-gray-50 dark:bg-dark-900 text-gray-600 dark:text-gray-300 rounded hover:bg-gray-100">
            Back
          </button>
          <button onClick={() => onUpdateStatus(t._id, 'Done')} className="px-3 py-1.5 text-xs font-medium bg-green-500 text-white rounded hover:bg-green-600 flex items-center gap-1">
            <CheckCircle2 size={11} /> Validate
          </button>
        </>
      )}
      {status === 'Done' && <span className="text-xs text-green-600 flex items-center gap-1"><CheckCircle2 size={11} /> Completed</span>}
      {status === 'Cancelled' && <span className="text-xs text-red-500 flex items-center gap-1"><XCircle size={11} /> Cancelled</span>}
    </div>
  </div>
);

const Transfers = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTransfers = async () => {
    try {
      const res = await api.get('/inventory');
      setTransactions(res.data.data.filter(t => t.type === 'Transfer'));
    } catch {
      showToast.error('Failed to load transfers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTransfers(); }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.put(`/inventory/${id}/status`, { status: newStatus });
      showToast.success(`Transfer ${newStatus === 'Done' ? 'completed' : 'updated'}`);
      fetchTransfers();
    } catch (err) {
      showToast.error(err.response?.data?.error || 'Failed to update');
    }
  };

  const drafts = transactions.filter(t => t.status === 'Draft');
  const ready = transactions.filter(t => t.status === 'Ready');
  const done = transactions.filter(t => t.status === 'Done');

  if (loading) return <div className="p-8 text-center text-gray-400">Loading Transfers...</div>;

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ArrowRightLeft size={22} className="text-indigo-500" /> Internal Transfers
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Move stock between warehouses or locations.</p>
        </div>
        <button onClick={() => navigate('/operations/transfers')} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> New Transfer
        </button>
      </div>

      {transactions.length === 0 ? (
        <div className="card p-12 text-center">
          <ArrowRightLeft size={40} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
          <p className="text-gray-500 dark:text-gray-400 mb-4">No internal transfers yet.</p>
          <button onClick={() => navigate('/operations/transfers')} className="btn-primary inline-flex items-center gap-2">
            <Plus size={16} /> Create First Transfer
          </button>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 overflow-hidden min-h-[600px]">
          {Object.entries(statusConfig).map(([status, cfg]) => {
            const Icon = cfg.icon;
            const list = status === 'Draft' ? drafts : status === 'Ready' ? ready : done;
            return (
              <div key={status} className="flex flex-col bg-gray-100 dark:bg-gray-800 rounded-xl max-h-full">
                <div className={`p-4 border-b-2 font-bold flex items-center justify-between ${cfg.color}`}>
                  <div className="flex items-center gap-2"><Icon size={16} />{cfg.label}</div>
                  <span className="bg-white dark:bg-dark-800 text-xs py-0.5 px-2.5 rounded-full text-gray-700 dark:text-gray-200">{list.length}</span>
                </div>
                <div className="p-3 flex-1 overflow-y-auto space-y-3">
                  {list.map(t => <KanbanCard key={t._id} t={t} status={status} onUpdateStatus={handleUpdateStatus} />)}
                  {list.length === 0 && <p className="text-center py-8 text-gray-400 text-sm">No transfers here.</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Transfers;
