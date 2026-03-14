import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { showToast } from '../utils/toast';
import { Clock, CheckCircle2, CircleDashed, FileEdit, XCircle, ArrowRight, User as UserIcon, MapPin, Package } from 'lucide-react';

const KanbanColumn = ({ title, status, icon: Icon, colorClass, transactions, onUpdateStatus, onCancel, actionLabel }) => {
  return (
    <div className="flex flex-col bg-gray-100 dark:bg-gray-800 rounded-xl max-h-full">
      <div className={`p-4 border-b-2 font-bold flex items-center justify-between ${colorClass}`}>
        <div className="flex items-center">
          <Icon size={18} className="mr-2" />
          {title}
        </div>
        <span className="bg-white dark:bg-dark-800 text-xs py-0.5 px-2.5 rounded-full shadow-sm text-gray-700 dark:text-gray-200">
          {transactions.length}
        </span>
      </div>
      
      <div className="p-3 flex-1 overflow-y-auto space-y-3">
        {transactions.map(t => (
          <div key={t._id} className="bg-white dark:bg-dark-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow relative group">
            <div className="flex justify-between items-start mb-2">
              <span className="text-xs font-mono text-gray-500 dark:text-gray-400 dark:text-gray-500">
                {new Date(t.createdAt).toLocaleDateString()}
              </span>
              {status !== 'Done' && status !== 'Cancelled' && (
                <button 
                  onClick={() => onCancel(t._id)}
                  title="Cancel Delivery"
                  className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <XCircle size={16} />
                </button>
              )}
            </div>
            
            <div className="flex items-center font-semibold text-gray-900 dark:text-white mb-1">
              <Package size={14} className="mr-1 text-orange-500" />
              {t.product?.name || 'Unknown Product'}
            </div>
            
            <div className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">
              -{t.quantity} <span className="text-sm font-normal text-gray-500 dark:text-gray-400 dark:text-gray-500">units</span>
            </div>
            
            <div className="space-y-1 text-xs text-gray-600 dark:text-gray-300 mb-4">
              {t.sourceLocation && (
                <div className="flex items-center">
                  <MapPin size={12} className="mr-1 text-red-400" />
                  From: {t.sourceLocation.name}
                </div>
              )}
              {t.partyName && (
                <div className="flex items-center">
                  <UserIcon size={12} className="mr-1" />
                  Customer: {t.partyName}
                </div>
              )}
              {t.notes && (
                <div className="mt-2 italic text-gray-500 dark:text-gray-400 dark:text-gray-500 border-l-2 border-gray-200 dark:border-gray-700 pl-2">
                  "{t.notes}"
                </div>
              )}
            </div>
            
            <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 flex justify-end space-x-2">
              {status === 'Draft' && (
                <button 
                  onClick={() => onUpdateStatus(t._id, 'Ready')}
                  className="px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition-colors flex items-center"
                >
                  {actionLabel.draft} <ArrowRight size={12} className="ml-1" />
                </button>
              )}
              {status === 'Ready' && (
                <>
                  <button 
                    onClick={() => onUpdateStatus(t._id, 'Draft')}
                    className="px-3 py-1.5 text-xs font-medium bg-gray-50 dark:bg-dark-900 text-gray-600 dark:text-gray-300 rounded hover:bg-gray-100 dark:bg-gray-800 transition-colors"
                  >
                    Back to Pick
                  </button>
                  <button 
                    onClick={() => onUpdateStatus(t._id, 'Done')}
                    className="px-3 py-1.5 text-xs font-medium bg-green-500 text-white rounded shadow-sm hover:bg-green-600 transition-colors flex items-center"
                  >
                    <CheckCircle2 size={12} className="mr-1" /> {actionLabel.ready}
                  </button>
                </>
              )}
              {status === 'Done' && (
                <span className="text-xs font-medium text-green-600 flex items-center">
                  <CheckCircle2 size={12} className="mr-1" /> Delivered
                </span>
              )}
              {status === 'Cancelled' && (
                <span className="text-xs font-medium text-red-600 flex items-center">
                  <XCircle size={12} className="mr-1" /> Cancelled
                </span>
              )}
            </div>
          </div>
        ))}
        {transactions.length === 0 && (
          <div className="text-center py-8 text-gray-400 dark:text-gray-500 text-sm">
            No deliveries here.
          </div>
        )}
      </div>
    </div>
  );
};

const Deliveries = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDeliveries = async () => {
    try {
      const res = await api.get('/inventory');
      // Filter only deliveries
      const deliveries = res.data.data.filter(t => t.type === 'Delivery');
      setTransactions(deliveries);
    } catch (error) {
      console.error('Error fetching deliveries:', error);
      showToast.error('Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.put(`/inventory/${id}/status`, { status: newStatus });
      showToast.success(`Delivery marked as ${newStatus}`);
      fetchDeliveries();
    } catch (error) {
      showToast.error(error.response?.data?.error || 'Failed to update status');
    }
  };

  const drafts = transactions.filter(t => t.status === 'Draft');
  const ready = transactions.filter(t => t.status === 'Ready');
  const done = transactions.filter(t => t.status === 'Done');

  if (loading) {
    return <div className="p-8 text-center text-gray-500 dark:text-gray-400 dark:text-gray-500">Loading Deliveries...</div>;
  }

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Delivery Orders Board</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 font-medium">Manage outgoing shipments</p>
        </div>
        <button 
          onClick={() => window.location.href = '/operations/deliveries'}
          className="btn-primary"
        >
          + New Delivery
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 pb-6 overflow-hidden min-h-[600px]">
        <KanbanColumn 
          title="To Pick (Draft)" 
          status="Draft" 
          icon={FileEdit} 
          colorClass="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-dark-900"
          transactions={drafts}
          onUpdateStatus={handleUpdateStatus}
          onCancel={(id) => handleUpdateStatus(id, 'Cancelled')}
          actionLabel={{ draft: 'Mark Picked / Packed' }}
        />
        <KanbanColumn 
          title="Packed / Ready" 
          status="Ready" 
          icon={CircleDashed} 
          colorClass="border-orange-400 text-orange-800 bg-orange-50/50"
          transactions={ready}
          onUpdateStatus={handleUpdateStatus}
          onCancel={(id) => handleUpdateStatus(id, 'Cancelled')}
          actionLabel={{ ready: 'Validate Delivery' }}
        />
        <KanbanColumn 
          title="Delivered (Done)" 
          status="Done" 
          icon={CheckCircle2} 
          colorClass="border-green-400 text-green-800 bg-green-50/50"
          transactions={done}
          onUpdateStatus={handleUpdateStatus}
          onCancel={(id) => handleUpdateStatus(id, 'Cancelled')}
          actionLabel={{}}
        />
      </div>
    </div>
  );
};

export default Deliveries;
