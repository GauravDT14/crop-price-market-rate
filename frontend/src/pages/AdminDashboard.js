import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAnalytics } from '../utils/api';
import { Button } from '../components/ui/button';
import { Users, Wheat, MapPin, TrendingUp, Settings, LogOut } from 'lucide-react';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const data = await getAnalytics();
      setAnalytics(data);
    } catch (error) {
      toast.error('Failed to load analytics');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  return (
    <div data-testid="admin-dashboard" className="min-h-screen bg-[#F5F5F0]">
      <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white p-6 rounded-b-3xl shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold" style={{fontFamily: 'Manrope'}}>Admin Dashboard</h1>
          <button data-testid="admin-logout-button" onClick={handleLogout} className="p-3 bg-white/20 rounded-full hover:bg-white/30 transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6 max-w-6xl mx-auto">
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div data-testid="stat-farmers" className="bg-white p-6 rounded-2xl shadow-md">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#E8F5E9] rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-[#2E7D32]" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#1B1B1B]">{analytics.total_farmers}</div>
                  <div className="text-sm text-[#616161]">Total Farmers</div>
                </div>
              </div>
            </div>

            <div data-testid="stat-crops" className="bg-white p-6 rounded-2xl shadow-md">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#FFF8E1] rounded-full flex items-center justify-center">
                  <Wheat className="w-6 h-6 text-[#F9A825]" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#1B1B1B]">{analytics.total_crops}</div>
                  <div className="text-sm text-[#616161]">Total Crops</div>
                </div>
              </div>
            </div>

            <div data-testid="stat-mandis" className="bg-white p-6 rounded-2xl shadow-md">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#E8F5E9] rounded-full flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-[#2E7D32]" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#1B1B1B]">{analytics.total_mandis}</div>
                  <div className="text-sm text-[#616161]">Total Mandis</div>
                </div>
              </div>
            </div>

            <div data-testid="stat-prices" className="bg-white p-6 rounded-2xl shadow-md">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#FFF8E1] rounded-full flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-[#F9A825]" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-[#1B1B1B]">{analytics.total_prices}</div>
                  <div className="text-sm text-[#616161]">Price Records</div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            data-testid="manage-prices-button"
            onClick={() => navigate('/admin/prices')}
            className="bg-white p-8 rounded-2xl shadow-md hover:shadow-lg transition-all text-left card-hover"
          >
            <div className="w-16 h-16 bg-[#E8F5E9] rounded-full flex items-center justify-center mb-4">
              <Settings className="w-8 h-8 text-[#2E7D32]" />
            </div>
            <h2 className="text-2xl font-bold text-[#1B1B1B] mb-2" style={{fontFamily: 'Manrope'}}>Manage Prices</h2>
            <p className="text-[#616161]">Add and update daily crop prices</p>
          </button>

          <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white p-8 rounded-2xl shadow-md">
            <h2 className="text-2xl font-bold mb-4" style={{fontFamily: 'Manrope'}}>Active Alerts</h2>
            <div className="text-5xl font-bold mb-2">{analytics?.total_alerts || 0}</div>
            <p className="text-[#C8E6C9]">Farmers monitoring prices</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;