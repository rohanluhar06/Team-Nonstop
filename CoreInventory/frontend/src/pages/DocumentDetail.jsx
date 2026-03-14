import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { ArrowLeft, CheckCircle, FileText, XCircle, ArrowRightCircle } from 'lucide-react';
import { showToast } from '../utils/toast';

const DocumentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        // Find single transaction. Backend doesn't have a /:id GET route, 
        // but we can filter the main list. For efficiency, ideally there's a specific route.
        // We will fetch all and find, or just fetch if we added a route.
        const res = await api.get('/inventory');
        const found = res.data.data.find(t => t._id === id);
        if (found) {
          setDoc(found);
        } else {
          showToast.error('Document not found');
          navigate('/history');
        }
      } catch (error) {
        showToast.error('Error loading document');
      } finally {
        setLoading(false);
      }
    };
    fetchDoc();
  }, [id, navigate]);

  const handleStatusUpdate = async (newStatus) => {
    if (!window.confirm(`Are you sure you want to change status to ${newStatus}?`)) return;

    try {
      const res = await api.put(`/inventory/${id}/status`, { status: newStatus });
      setDoc(res.data.data);
      showToast.success(`Document marked as ${newStatus}`);
      if (newStatus === 'Done') {
         // Re-fetch to get populated fields after backend return
         const refreshRes = await api.get('/inventory');
         const found = refreshRes.data.data.find(t => t._id === id);
         setDoc(found);
      }
    } catch (error) {
      showToast.error(error.response?.data?.error || 'Failed to update status');
    }
  };

  if (loading) return <div className="text-center p-8">Loading document...</div>;
  if (!doc) return null;

  const isManager = user?.role === 'Inventory Manager';

  // Allowed transitions matching backend logic
  const canMarkReady = doc.status === 'Draft';
  // Backend allows managers to go Draft -> Ready or Ready -> Done.
  // Actually, backend updateTransactionStatus says only manager can approve. 
  const canMarkDone = doc.status === 'Ready' && isManager;
  const canCancel = (doc.status === 'Draft' || doc.status === 'Ready') && isManager;

  const statusColors = {
    Draft: 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100 border-gray-200 dark:border-gray-700',
    Ready: 'bg-blue-100 text-blue-800 border-blue-200',
    Done: 'bg-green-100 text-green-800 border-green-200',
    Cancelled: 'bg-red-100 text-red-800 border-red-200'
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:text-white transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" /> Back
        </button>
        <span className={`px-3 py-1 rounded-full text-sm font-medium border ${statusColors[doc.status] || 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-100'}`}>
          {doc.status}
        </span>
      </div>

      <div className="card border border-gray-100 dark:border-gray-700 p-6 md:p-8">
        <div className="flex justify-between items-start mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
              <FileText className="w-6 h-6 mr-2 text-primary-500" />
              {doc.type} Document
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 mt-1">ID: {doc._id}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">Created</p>
            <p className="font-medium text-gray-900 dark:text-white">{new Date(doc.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">Product</p>
              <p className="font-semibold text-lg text-gray-900 dark:text-white">{doc.product?.name || 'Unknown Product'}</p>
              <p className="text-sm text-gray-600 dark:text-gray-300">SKU: {doc.product?.sku}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">Quantity</p>
              <p className="font-medium text-gray-900 dark:text-white">{doc.quantity}</p>
            </div>
          </div>
          
          <div className="space-y-4 bg-gray-50 dark:bg-dark-900 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
            {doc.partyName && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">{doc.type === 'Receipt' ? 'Supplier' : 'Customer'}</p>
                <p className="font-medium text-gray-900 dark:text-white">{doc.partyName}</p>
              </div>
            )}
            {doc.sourceLocation && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">Source Location</p>
                <p className="font-medium text-gray-900 dark:text-white">{doc.sourceLocation?.name}</p>
              </div>
            )}
            {doc.destinationLocation && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">Destination Location</p>
                <p className="font-medium text-gray-900 dark:text-white">{doc.destinationLocation?.name}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">Performed By</p>
              <p className="font-medium text-gray-900 dark:text-white">{doc.performedBy?.username || 'System'}</p>
            </div>
          </div>
        </div>

        {doc.notes && (
          <div className="mb-8">
            <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 mb-1">Notes</p>
            <p className="text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-dark-900 p-3 rounded-md border border-gray-100 dark:border-gray-700">{doc.notes}</p>
          </div>
        )}

        {/* Workflow Actions */}
        <div className="flex flex-wrap gap-4 pt-6 border-t border-gray-100 dark:border-gray-700">
          {canMarkReady && (
            <button
              onClick={() => handleStatusUpdate('Ready')}
              className="flex items-center btn-secondary"
            >
              <ArrowRightCircle className="w-5 h-5 mr-2" /> Mark as Ready
            </button>
          )}
          
          {canMarkDone && (
            <button
              onClick={() => handleStatusUpdate('Done')}
              className="flex items-center btn-primary"
            >
              <CheckCircle className="w-5 h-5 mr-2" /> Validate & Finish
            </button>
          )}

          {canCancel && (
            <button
              onClick={() => handleStatusUpdate('Cancelled')}
              className="flex items-center px-4 py-2 text-sm font-medium text-red-700 bg-red-100 border border-transparent rounded-lg hover:bg-red-200 transition-colors"
            >
              <XCircle className="w-5 h-5 mr-2" /> Cancel Document
            </button>
          )}
          
          {doc.status === 'Done' && (
            <div className="flex items-center text-green-600 font-medium">
               <CheckCircle className="w-5 h-5 mr-2" /> Stock Applied
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default DocumentDetail;
