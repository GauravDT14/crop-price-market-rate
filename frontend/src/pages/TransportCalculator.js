import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { calculateTransport } from '../utils/api';
import { t } from '../utils/translations';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { ArrowLeft, TrendingUp, TrendingDown } from 'lucide-react';
import { toast } from 'sonner';

const TransportCalculator = () => {
  const { language } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    distance_km: '',
    transport_cost_per_km: '',
    quantity_quintal: '',
    price_at_source: '',
    price_at_destination: ''
  });
  const [result, setResult] = useState(null);

  const handleCalculate = async () => {
    if (Object.values(formData).some(v => !v)) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      const data = {
        distance_km: parseFloat(formData.distance_km),
        transport_cost_per_km: parseFloat(formData.transport_cost_per_km),
        quantity_quintal: parseFloat(formData.quantity_quintal),
        price_at_source: parseFloat(formData.price_at_source),
        price_at_destination: parseFloat(formData.price_at_destination)
      };
      const calculation = await calculateTransport(data);
      setResult(calculation);
      toast.success('Calculation complete');
    } catch (error) {
      toast.error('Calculation failed');
    }
  };

  return (
    <div data-testid="transport-calculator-page" className="min-h-screen bg-[#F5F5F0] pb-8">
      <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white p-6 rounded-b-3xl shadow-lg">
        <div className="flex items-center gap-4">
          <button data-testid="back-button" onClick={() => navigate(-1)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold" style={{fontFamily: 'Manrope'}}>{t('transportCalculator', language)}</h1>
        </div>
      </div>

      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <div className="bg-white p-6 rounded-2xl shadow-md space-y-4">
          <div>
            <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('distance', language)}</label>
            <Input
              data-testid="distance-input"
              type="number"
              value={formData.distance_km}
              onChange={(e) => setFormData({...formData, distance_km: e.target.value})}
              placeholder="e.g., 50"
              className="h-12 rounded-xl"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('transportCost', language)}</label>
            <Input
              data-testid="transport-cost-input"
              type="number"
              value={formData.transport_cost_per_km}
              onChange={(e) => setFormData({...formData, transport_cost_per_km: e.target.value})}
              placeholder="e.g., 10"
              className="h-12 rounded-xl"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('quantity', language)}</label>
            <Input
              data-testid="quantity-input"
              type="number"
              value={formData.quantity_quintal}
              onChange={(e) => setFormData({...formData, quantity_quintal: e.target.value})}
              placeholder="e.g., 100"
              className="h-12 rounded-xl"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('priceAtSource', language)}</label>
            <Input
              data-testid="price-source-input"
              type="number"
              value={formData.price_at_source}
              onChange={(e) => setFormData({...formData, price_at_source: e.target.value})}
              placeholder="e.g., 2000"
              className="h-12 rounded-xl"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('priceAtDestination', language)}</label>
            <Input
              data-testid="price-destination-input"
              type="number"
              value={formData.price_at_destination}
              onChange={(e) => setFormData({...formData, price_at_destination: e.target.value})}
              placeholder="e.g., 2500"
              className="h-12 rounded-xl"
            />
          </div>

          <Button
            data-testid="calculate-button"
            onClick={handleCalculate}
            className="w-full h-12 bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full font-semibold"
          >
            {t('calculate', language)}
          </Button>
        </div>

        {result && (
          <div data-testid="calculation-result" className={`p-6 rounded-2xl shadow-lg ${
            result.is_profitable
              ? 'bg-gradient-to-r from-[#2E7D32] to-[#1B5E20]'
              : 'bg-gradient-to-r from-[#D32F2F] to-[#B71C1C]'
          } text-white space-y-4 animate-in`}>
            <div className="flex items-center gap-3 mb-4">
              {result.is_profitable ? (
                <TrendingUp className="w-10 h-10" />
              ) : (
                <TrendingDown className="w-10 h-10" />
              )}
              <h2 className="text-2xl font-bold" style={{fontFamily: 'Manrope'}}>
                {result.is_profitable ? t('profitable', language) : t('notProfitable', language)}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl">
                <div className="text-sm opacity-90">{t('totalTransportCost', language)}</div>
                <div className="text-2xl font-bold">₹{result.total_transport_cost}</div>
              </div>

              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl">
                <div className="text-sm opacity-90">{t('totalSaleValue', language)}</div>
                <div className="text-2xl font-bold">₹{result.total_sale_value}</div>
              </div>

              <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl">
                <div className="text-sm opacity-90">{t('netProfit', language)}</div>
                <div className="text-2xl font-bold">₹{result.net_profit}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransportCalculator;