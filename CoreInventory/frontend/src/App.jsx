import React, { useContext, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';

// Layout & Pages
import Layout from './components/Layout';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Warehouses from './pages/Warehouses';
import Operations from './pages/Operations';
import Receipts from './pages/Receipts';
import Deliveries from './pages/Deliveries';
import History from './pages/History';
import Staff from './pages/Staff';
import VerifyOTP from './pages/VerifyOTP';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import DocumentDetail from './pages/DocumentDetail';
import Settings from './pages/Settings';
import Suppliers from './pages/Suppliers';
import Transfers from './pages/Transfers';
import Adjustments from './pages/Adjustments';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

import { Toaster } from 'react-hot-toast';

function App() {
  useEffect(() => {
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme === 'dark' || (!storedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        {/* Private Routes with Layout */}
        <Route
          path="/*"
          element={
            <PrivateRoute>
              <Layout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/warehouses" element={<Warehouses />} />
                  <Route path="/receipts" element={<Receipts />} />
                  <Route path="/deliveries" element={<Deliveries />} />
                  <Route path="/operations/:type" element={<Operations />} />
                  <Route path="/operation/:id" element={<DocumentDetail />} />
                  <Route path="/history" element={<History />} />
                  <Route path="/staff" element={<Staff />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/suppliers" element={<Suppliers />} />
                  <Route path="/transfers" element={<Transfers />} />
                  <Route path="/adjustments" element={<Adjustments />} />
                </Routes>
              </Layout>
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
