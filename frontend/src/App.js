import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import WelcomePage from './pages/WelcomePage';
import LoginPage from './pages/LoginPage';
import FarmerDashboard from './pages/FarmerDashboard';
import CropListPage from './pages/CropListPage';
import CropDetailPage from './pages/CropDetailPage';
import MandiComparison from './pages/MandiComparison';
import PriceAlerts from './pages/PriceAlerts';
import TransportCalculator from './pages/TransportCalculator';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminPriceManagement from './pages/AdminPriceManagement';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div data-testid="loading-screen" className="flex items-center justify-center min-h-screen"><div className="text-lg">Loading...</div></div>;
  }
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" />;
  }
  
  return children;
};

function AppRoutes() {
  return (
    <div className="App">
      <Routes>
        <Route path="/welcome" element={<WelcomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        
        <Route path="/" element={<ProtectedRoute><FarmerDashboard /></ProtectedRoute>} />
        <Route path="/crops" element={<ProtectedRoute><CropListPage /></ProtectedRoute>} />
        <Route path="/crops/:cropId" element={<ProtectedRoute><CropDetailPage /></ProtectedRoute>} />
        <Route path="/compare" element={<ProtectedRoute><MandiComparison /></ProtectedRoute>} />
        <Route path="/alerts" element={<ProtectedRoute><PriceAlerts /></ProtectedRoute>} />
        <Route path="/transport" element={<ProtectedRoute><TransportCalculator /></ProtectedRoute>} />
        
        <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/prices" element={<ProtectedRoute adminOnly><AdminPriceManagement /></ProtectedRoute>} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-center" richColors />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;