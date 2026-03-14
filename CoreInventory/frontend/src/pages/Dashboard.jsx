import React, { useState, useEffect } from 'react';
import { Package, AlertTriangle, AlertCircle, ArrowRightLeft, TrendingUp, IndianRupee, Clock, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { showToast } from '../utils/toast';

const DashboardCard = ({ title, value, icon: Icon, colorClass, description }) => {
  // Extract text color from bg color class for the icon
  const textColorClass = colorClass.replace('bg-', 'text-').replace('-100', '-600');
  return (
    <div className="card p-6 flex flex-col relative hover:shadow-md transition-all duration-200 group border-gray-100 dark:border-gray-700">
      <div className="flex justify-between items-start mb-2">
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 font-medium mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${colorClass} bg-opacity-20 group-hover:scale-110 transition-transform duration-300`}>
          <Icon size={24} className={textColorClass} />
        </div>
      </div>
      {description && <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 font-medium">{description}</p>}
    </div>
  );
};

const Dashboard = () => {
  const [data, setData] = useState({
    totalProducts: 0,
    lowStockItems: 0,
    outOfStockItems: 0,
    totalStock: 0,
    totalInventoryValue: 0,
    lowStockProducts: [],
    outOfStockProducts: [],
    topValueProducts: [],
    categoryValue: [],
    inventoryValueTrend: [],
    pendingReceipts: 0,
    pendingDeliveries: 0,
    pendingMoves: 0,
    statusCounts: { draft: 0, ready: 0, done: 0 },
    todayActivity: { receipts: 0, deliveries: 0, transfers: 0, adjustments: 0 },
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/dashboard');
        setData(res.data.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        showToast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="card p-6 h-32 bg-gray-100 dark:bg-gray-800 border-gray-100 dark:border-gray-700 flex flex-col justify-between">
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 h-64 bg-gray-100 dark:bg-gray-800 border-gray-100 dark:border-gray-700 lg:col-span-1"></div>
        <div className="card p-6 h-64 bg-gray-100 dark:bg-gray-800 border-gray-100 dark:border-gray-700 lg:col-span-1"></div>
        <div className="card p-6 h-64 bg-gray-100 dark:bg-gray-800 border-gray-100 dark:border-gray-700 lg:col-span-1"></div>
      </div>
      <div className="card p-6 h-80 bg-gray-100 dark:bg-gray-800 border-gray-100 dark:border-gray-700 w-full"></div>
    </div>
  );

  // Mock data for chart if backend doesn't provide chartData directly
  const chartData = [
    { name: 'Mon', receipts: 12, deliveries: 8 },
    { name: 'Tue', receipts: 19, deliveries: 15 },
    { name: 'Wed', receipts: 3, deliveries: 5 },
    { name: 'Thu', receipts: 5, deliveries: 10 },
    { name: 'Fri', receipts: 2, deliveries: 4 },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h2>
      
      {/* 1. KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <DashboardCard title="Total Products" value={data.totalProducts} icon={Package} colorClass="bg-blue-100" description="Products currently tracked" />
        <DashboardCard title="Total Inventory Value" value={`₹ ${data.totalInventoryValue.toLocaleString()}`} icon={IndianRupee} colorClass="bg-green-100" description="Cumulative asset valuation" />
        <DashboardCard title="Low Stock Items" value={data.lowStockItems} icon={AlertTriangle} colorClass="bg-orange-100" description="Items needing restock" />
        <DashboardCard title="Out of Stock" value={data.outOfStockItems} icon={AlertCircle} colorClass="bg-red-100" description="Critical inventory shortages" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 2. Inventory Alerts */}
        <div className="card p-6 border-orange-200">
          <div className="flex items-center mb-4">
            <AlertCircle className="text-orange-500 mr-2" size={20} />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Inventory Alerts</h3>
          </div>
          <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
            {data.lowStockAlerts && data.lowStockAlerts.map(alert => (
              <div key={alert.productId} className={`p-3 rounded-lg border transition-colors ${alert.stock === 0 ? 'bg-red-50 border-red-100 hover:bg-red-100/50' : 'bg-orange-50 border-orange-100 hover:bg-orange-100/50'}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <p className={`font-semibold ${alert.stock === 0 ? 'text-red-800' : 'text-orange-800'}`}>{alert.name}</p>
                    <p className={`text-[10px] font-medium uppercase tracking-wider ${alert.stock === 0 ? 'text-red-500' : 'text-orange-500'}`}>{alert.warehouse}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded shadow-sm bg-white dark:bg-dark-800 ${alert.stock === 0 ? 'text-red-700' : 'text-orange-700'}`}>
                    {alert.stock === 0 ? 'OUT OF STOCK' : `STOCK: ${alert.stock}`}
                  </span>
                </div>
                <p className={`text-xs mt-2 ${alert.stock === 0 ? 'text-red-600' : 'text-orange-700'}`}>
                  Suggested reorder: <span className="font-bold">{alert.suggestedReorder} units</span>
                </p>
                <div className="flex justify-end mt-2">
                  <Link 
                    to="/operations/receipts" 
                    state={{ productId: alert.productId, quantity: alert.suggestedReorder }} 
                    className={`text-xs font-medium text-white px-3 py-1.5 rounded shadow-sm transition-all hover:shadow ${alert.stock === 0 ? 'bg-red-600 hover:bg-red-700' : 'bg-orange-500 hover:bg-orange-600'}`}
                  >
                    Create Receipt
                  </Link>
                </div>
              </div>
            ))}
            {(!data.lowStockAlerts || data.lowStockAlerts.length === 0) && (
              <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500 italic text-center py-4">No current inventory alerts.</p>
            )}
          </div>
        </div>

        {/* 3. Top Value Products Widget */}
        <div className="card p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
            <TrendingUp size={18} className="mr-2 text-indigo-500" /> Top Value Products
          </h3>
          <div className="space-y-3">
            {data.topValueProducts.map((p, idx) => (
              <div key={p._id} className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-2 last:border-0">
                <div className="flex items-center">
                  <span className="text-xs font-bold text-gray-400 dark:text-gray-500 w-5">{idx + 1}.</span>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100">{p.name}</p>
                </div>
                <p className="text-sm font-bold text-green-700">₹ {p.inventoryValue?.toLocaleString()}</p>
              </div>
            ))}
            {data.topValueProducts.length === 0 && <p className="text-sm text-gray-500 dark:text-gray-400 dark:text-gray-500">No products found.</p>}
          </div>
        </div>

        {/* 4. Inventory Insights & Today's Activity */}
        <div className="card p-6 bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-100">
          <h3 className="text-lg font-bold text-indigo-900 mb-4 flex items-center">
            <Activity size={18} className="mr-2" /> Inventory Insights
          </h3>
          <div className="space-y-3 mb-6">
            <div className="flex justify-between text-sm">
              <span className="text-indigo-700">Total Inventory Value:</span>
              <span className="font-bold text-indigo-900">₹ {data.totalInventoryValue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-indigo-700">Low Stock Products:</span>
              <span className="font-bold text-indigo-900">{data.lowStockItems}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-indigo-700">Out of Stock Products:</span>
              <span className="font-bold text-indigo-900">{data.outOfStockItems}</span>
            </div>
          </div>
          
          <h4 className="text-sm font-bold text-indigo-800 mb-2 uppercase tracking-wide flex items-center">
            <Clock size={14} className="mr-1" /> Today's Completed Activity
          </h4>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-white dark:bg-dark-800/60 p-2 rounded text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500">Receipts</p>
              <p className="font-bold text-blue-700">{data.todayActivity.receipts}</p>
            </div>
            <div className="bg-white dark:bg-dark-800/60 p-2 rounded text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500">Deliveries</p>
              <p className="font-bold text-orange-700">{data.todayActivity.deliveries}</p>
            </div>
            <div className="bg-white dark:bg-dark-800/60 p-2 rounded text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500">Transfers</p>
              <p className="font-bold text-purple-700">{data.todayActivity.transfers}</p>
            </div>
            <div className="bg-white dark:bg-dark-800/60 p-2 rounded text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 dark:text-gray-500">Adjustments</p>
              <p className="font-bold text-gray-700 dark:text-gray-200">{data.todayActivity.adjustments}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 5. Inventory Value Trend Chart */}
        <div className="card p-6 lg:col-span-2">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
            <TrendingUp size={18} className="mr-2 text-primary-500" /> Inventory Value Trend
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.inventoryValueTrend} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} minTickGap={20} />
                <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value.toLocaleString()}`} tick={{ fontSize: 12, fill: '#6B7280' }} width={80} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}
                  formatter={(value) => [`₹ ${value.toLocaleString()}`, 'Total Value']} 
                  labelStyle={{ color: '#374151', fontWeight: 'bold', marginBottom: '4px' }}
                />
                <Line type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={3} activeDot={{ r: 6, strokeWidth: 0 }} animationDuration={1500} dot={{ r: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 6. Inventory Value by Category Chart */}
        <div className="card p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Inventory Value by Category</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.categoryValue} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis type="number" axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value >= 1000 ? value/1000 + 'k' : value}`} tick={{ fontSize: 12 }} />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={80} tick={{ fontSize: 12 }} />
                <Tooltip cursor={{fill: '#f3f4f6'}} formatter={(value) => [`₹ ${value.toLocaleString()}`, 'Value']} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                <Bar dataKey="value" fill="#10B981" radius={[0, 4, 4, 0]} barSize={20} animationDuration={1500} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        {/* Pending Operations Summaries */}
        <div className="space-y-6">
          <div className="card p-6 bg-gray-50 dark:bg-dark-900/50">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Pending Operations</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-white dark:bg-dark-800 rounded shadow-sm border border-gray-100 dark:border-gray-700">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Pending Receipts</span>
                <span className="text-lg font-bold text-blue-600">{data.pendingReceipts}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white dark:bg-dark-800 rounded shadow-sm border border-gray-100 dark:border-gray-700">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Pending Deliveries</span>
                <span className="text-lg font-bold text-orange-600">{data.pendingDeliveries}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white dark:bg-dark-800 rounded shadow-sm border border-gray-100 dark:border-gray-700">
                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Pending Transfers</span>
                <span className="text-lg font-bold text-purple-600">{data.pendingMoves}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
