import React, { useState, useContext, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Package, Truck, ArrowRightLeft, Settings, 
  LogOut, Menu, X, Box, User, Clock, Users, Building2, ChevronRight 
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(false);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Products', path: '/products', icon: Package },
    { name: 'Warehouses', path: '/warehouses', icon: Box },
    { name: 'Receipts', path: '/receipts', icon: ArrowRightLeft },
    { name: 'Deliveries', path: '/deliveries', icon: Truck },
    { name: 'Internal Transfers', path: '/transfers', icon: ArrowRightLeft },
    { name: 'Adjustments', path: '/adjustments', icon: Settings },
    { name: 'History / Ledger', path: '/history', icon: Clock },
    { name: 'Suppliers', path: '/suppliers', icon: Building2 },
    { name: 'Staff Management', path: '/staff', icon: Users, role: 'Inventory Manager' },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const sidebarVariants = {
    open: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 30 } },
    closed: { x: '-100%', opacity: 0, transition: { type: 'spring', stiffness: 300, damping: 30 } }
  };

  const navItemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i) => ({
      opacity: 1,
      x: 0,
      transition: {
        delay: i * 0.05,
        duration: 0.3,
        ease: 'easeOut'
      }
    })
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-950 flex flex-col md:flex-row transition-colors duration-300">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between bg-dark-900 text-white p-4 shadow-lg z-30">
        <div className="flex items-center space-x-2">
          <div className="bg-primary-600 p-1.5 rounded-lg shadow-primary-500/20 shadow-lg">
            <Box size={20} className="text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">CoreInventory</span>
        </div>
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)} 
          className="p-2 rounded-lg hover:bg-dark-800 transition-colors focus:outline-none"
        >
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Mobile Overlay */}
      <AnimatePresence>
        {isMobile && sidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar Container */}
      <motion.aside
        initial={false}
        animate={!isMobile || sidebarOpen ? "open" : "closed"}
        variants={sidebarVariants}
        className={clsx(
          "bg-dark-900 text-white w-72 flex-shrink-0 flex flex-col h-full z-50 transition-colors border-r border-dark-800",
          "md:static fixed top-0 left-0"
        )}
      >
        {/* Sidebar Header / Logo */}
        <div className="p-8 hidden md:flex items-center space-x-3">
          <motion.div 
            whileHover={{ scale: 1.05, rotate: 5 }}
            className="bg-gradient-to-br from-primary-500 to-primary-700 p-2 rounded-xl shadow-lg shadow-primary-500/20"
          >
            <Box size={24} className="text-white" />
          </motion.div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight leading-none">CoreInventory</h1>
            <div className="h-1 w-12 bg-primary-500 rounded-full mt-1 opacity-60" />
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto no-scrollbar">
          {navItems.map((item, i) => {
            if (item.role && user?.role !== item.role) return null;
            
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <motion.div
                key={item.name}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={navItemVariants}
              >
                <Link
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={clsx(
                    "group relative flex items-center px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200",
                    isActive
                      ? "bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-600/20"
                      : "text-gray-400 hover:bg-dark-800 hover:text-white"
                  )}
                >
                  <Icon 
                    size={20} 
                    className={clsx(
                      "mr-3 transition-transform group-hover:scale-110",
                      isActive ? "text-white" : "text-gray-500 group-hover:text-primary-400"
                    )} 
                  />
                  <span className="flex-1">{item.name}</span>
                  {isActive && (
                    <motion.div 
                      layoutId="sidebar-active-indicator"
                      className="absolute left-0 w-1 h-6 bg-white rounded-r-full"
                    />
                  )}
                  {!isActive && (
                    <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all text-gray-400" />
                  )}
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* User Profile Section */}
        <div className="p-6 mt-auto">
          <div className="bg-dark-800/50 rounded-2xl p-4 border border-dark-700/50 backdrop-blur-sm shadow-inner transition-all hover:bg-dark-800">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-dark-700 to-dark-600 flex items-center justify-center border border-dark-600 shadow-sm mr-3 group overflow-hidden relative">
                <User size={20} className="text-primary-400" />
                <motion.div 
                  initial={{ rotate: 0 }}
                  whileHover={{ rotate: 180 }}
                  className="absolute inset-0 border-2 border-transparent group-hover:border-primary-500/30 rounded-xl transition-all"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate text-white">{user?.username}</p>
                <p className="text-[10px] uppercase tracking-wider font-semibold text-gray-500">{user?.role}</p>
              </div>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={logout}
              className="flex items-center justify-center w-full px-4 py-2.5 text-xs font-bold text-red-400 bg-red-400/5 hover:bg-red-400/10 border border-red-400/20 rounded-xl transition-colors group"
            >
              <LogOut size={14} className="mr-2 transition-transform group-hover:-translate-x-1" />
              Sign Out
            </motion.button>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 dark:bg-dark-950 flex flex-col h-screen relative z-10">
        {/* Top Navbar */}
        <header className="bg-white/80 dark:bg-dark-900/80 backdrop-blur-md shadow-sm border-b border-gray-200 dark:border-dark-800 sticky top-0 z-20 flex items-center justify-end px-8 py-4 transition-colors">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400">
              <Clock size={16} />
              <span className="text-xs font-medium">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <div className="h-4 w-px bg-gray-200 dark:bg-dark-800" />
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] uppercase tracking-widest font-bold text-gray-500">Live System</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 md:p-10 flex-1 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
