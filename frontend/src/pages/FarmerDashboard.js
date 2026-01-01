import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCrops } from '../utils/api';
import { t } from '../utils/translations';
import { Button } from '../components/ui/button';
import { Home, TrendingUp, Bell, Calculator, LogOut, Wheat, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

const FarmerDashboard = () => {
  const { user, logout, language } = useAuth();
  const navigate = useNavigate();
  const [crops, setCrops] = useState([]);

  useEffect(() => {
    loadCrops();
  }, []);

  const loadCrops = async () => {
    try {
      const data = await getCrops('');
      setCrops(data.slice(0, 4));
    } catch (error) {
      toast.error('Failed to load crops');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/welcome');
  };

  return (
    <div data-testid="farmer-dashboard" className="min-h-screen bg-[#F5F5F0] pb-24">
      <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white p-6 rounded-b-3xl shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold" style={{fontFamily: 'Manrope'}}>{language === 'hi' ? 'नमस्ते' : 'Hello'}, {user?.name}</h1>
            <p className="text-[#C8E6C9] text-sm">{t('dashboard', language)}</p>
          </div>
          <button data-testid="logout-button" onClick={handleLogout} className="p-3 bg-white/20 rounded-full hover:bg-white/30 transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <div className="grid grid-cols-2 gap-4">
          <button
            data-testid="view-prices-button"
            onClick={() => navigate('/crops')}
            className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition-all card-hover"
          >
            <div className="w-12 h-12 bg-[#E8F5E9] rounded-full flex items-center justify-center mb-3">
              <TrendingUp className="w-6 h-6 text-[#2E7D32]" />
            </div>
            <div className="text-lg font-semibold text-[#1B1B1B]" style={{fontFamily: 'Manrope'}}>{t('viewPrices', language)}</div>
          </button>

          <button
            data-testid="compare-markets-button"
            onClick={() => navigate('/compare')}
            className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition-all card-hover"
          >
            <div className="w-12 h-12 bg-[#FFF8E1] rounded-full flex items-center justify-center mb-3">
              <BarChart3 className="w-6 h-6 text-[#F9A825]" />
            </div>
            <div className="text-lg font-semibold text-[#1B1B1B]" style={{fontFamily: 'Manrope'}}>{t('compareMarkets', language)}</div>
          </button>

          <button
            data-testid="set-alert-button"
            onClick={() => navigate('/alerts')}
            className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition-all card-hover"
          >
            <div className="w-12 h-12 bg-[#FFF3E0] rounded-full flex items-center justify-center mb-3">
              <Bell className="w-6 h-6 text-[#F9A825]" />
            </div>
            <div className="text-lg font-semibold text-[#1B1B1B]" style={{fontFamily: 'Manrope'}}>{t('setAlert', language)}</div>
          </button>

          <button
            data-testid="calculator-button"
            onClick={() => navigate('/transport')}
            className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition-all card-hover"
          >
            <div className="w-12 h-12 bg-[#E8F5E9] rounded-full flex items-center justify-center mb-3">
              <Calculator className="w-6 h-6 text-[#2E7D32]" />
            </div>
            <div className="text-lg font-semibold text-[#1B1B1B]" style={{fontFamily: 'Manrope'}}>{t('calculator', language)}</div>
          </button>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-md">
          <h2 className="text-xl font-bold text-[#1B1B1B] mb-4" style={{fontFamily: 'Manrope'}}>{t('crops', language)}</h2>
          <div className="grid grid-cols-2 gap-4">
            {crops.map((crop) => (
              <div
                data-testid={`crop-card-${crop.id}`}
                key={crop.id}
                onClick={() => navigate(`/crops/${crop.id}`)}
                className="cursor-pointer bg-[#F5F5F0] p-4 rounded-xl hover:shadow-md transition-shadow"
              >
                <img src={crop.image_url} alt={crop.name} className="w-full h-24 object-cover rounded-lg mb-2" />
                <div className="font-semibold text-[#1B1B1B]">{language === 'hi' ? crop.name_hi : crop.name}</div>
              </div>
            ))}
          </div>
          <Button
            data-testid="view-all-crops-button"
            onClick={() => navigate('/crops')}
            className="w-full mt-4 bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full h-12"
          >
            {language === 'hi' ? 'सभी फसलें देखें' : 'View All Crops'}
          </Button>
        </div>
      </div>

      <div className="mobile-bottom-nav">
        <button data-testid="nav-home" onClick={() => navigate('/')} className="flex flex-col items-center text-[#2E7D32]">
          <Home className="w-6 h-6" />
          <span className="text-xs mt-1">{t('dashboard', language)}</span>
        </button>
        <button data-testid="nav-crops" onClick={() => navigate('/crops')} className="flex flex-col items-center text-[#616161]">
          <Wheat className="w-6 h-6" />
          <span className="text-xs mt-1">{t('crops', language)}</span>
        </button>
        <button data-testid="nav-alerts" onClick={() => navigate('/alerts')} className="flex flex-col items-center text-[#616161]">
          <Bell className="w-6 h-6" />
          <span className="text-xs mt-1">{t('alerts', language)}</span>
        </button>
        <button data-testid="nav-calculator" onClick={() => navigate('/transport')} className="flex flex-col items-center text-[#616161]">
          <Calculator className="w-6 h-6" />
          <span className="text-xs mt-1">{t('calculator', language)}</span>
        </button>
      </div>
    </div>
  );
};

export default FarmerDashboard;