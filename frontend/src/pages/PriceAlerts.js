import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCrops, getAlerts, createAlert, deleteAlert } from '../utils/api';
import { t } from '../utils/translations';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { ArrowLeft, Bell, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';

const PriceAlerts = () => {
  const { language } = useAuth();
  const navigate = useNavigate();
  const [crops, setCrops] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    crop_id: '',
    target_price: '',
    alert_type: 'above'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [cropsData, alertsData] = await Promise.all([
        getCrops(''),
        getAlerts()
      ]);
      setCrops(cropsData);
      setAlerts(alertsData);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handleCreateAlert = async () => {
    if (!formData.crop_id || !formData.target_price) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      await createAlert(formData.crop_id, parseFloat(formData.target_price), formData.alert_type);
      toast.success('Alert created successfully');
      setShowCreateForm(false);
      setFormData({ crop_id: '', target_price: '', alert_type: 'above' });
      loadData();
    } catch (error) {
      toast.error('Failed to create alert');
    }
  };

  const handleDeleteAlert = async (alertId) => {
    try {
      await deleteAlert(alertId);
      toast.success('Alert deleted');
      loadData();
    } catch (error) {
      toast.error('Failed to delete alert');
    }
  };

  return (
    <div data-testid="price-alerts-page" className="min-h-screen bg-[#F5F5F0] pb-8">
      <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white p-6 rounded-b-3xl shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button data-testid="back-button" onClick={() => navigate(-1)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-2xl font-bold" style={{fontFamily: 'Manrope'}}>{t('myAlerts', language)}</h1>
          </div>
          <button
            data-testid="create-alert-button"
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="p-3 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        {showCreateForm && (
          <div data-testid="create-alert-form" className="bg-white p-6 rounded-2xl shadow-md space-y-4 animate-in">
            <h2 className="text-xl font-bold text-[#1B1B1B]" style={{fontFamily: 'Manrope'}}>{t('createAlert', language)}</h2>
            
            <div>
              <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('selectCrop', language)}</label>
              <Select value={formData.crop_id} onValueChange={(value) => setFormData({...formData, crop_id: value})}>
                <SelectTrigger data-testid="alert-crop-selector" className="h-12 rounded-xl">
                  <SelectValue placeholder={t('selectCrop', language)} />
                </SelectTrigger>
                <SelectContent>
                  {crops.map(crop => (
                    <SelectItem key={crop.id} value={crop.id}>
                      {language === 'hi' ? crop.name_hi : crop.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('targetPrice', language)}</label>
              <Input
                data-testid="target-price-input"
                type="number"
                value={formData.target_price}
                onChange={(e) => setFormData({...formData, target_price: e.target.value})}
                placeholder="Enter target price"
                className="h-12 rounded-xl"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">Alert Type</label>
              <Select value={formData.alert_type} onValueChange={(value) => setFormData({...formData, alert_type: value})}>
                <SelectTrigger data-testid="alert-type-selector" className="h-12 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="above">{t('alertWhenAbove', language)}</SelectItem>
                  <SelectItem value="below">{t('alertWhenBelow', language)}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              data-testid="submit-alert-button"
              onClick={handleCreateAlert}
              className="w-full h-12 bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full font-semibold"
            >
              {t('createAlert', language)}
            </Button>
          </div>
        )}

        <div className="space-y-4">
          {alerts.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl shadow-md text-center text-[#616161]">
              <Bell className="w-12 h-12 mx-auto mb-4 text-[#E0E0E0]" />
              <p>No alerts set yet</p>
            </div>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert.id}
                data-testid={`alert-card-${alert.id}`}
                className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="text-lg font-semibold text-[#1B1B1B]" style={{fontFamily: 'Manrope'}}>
                      {alert.crop_name}
                    </div>
                    <div className="text-sm text-[#616161] mt-1">
                      Alert when price goes {alert.alert_type === 'above' ? 'above' : 'below'} ₹{alert.target_price}
                    </div>
                    {alert.active && (
                      <div className="inline-block mt-2 px-3 py-1 bg-[#E8F5E9] text-[#2E7D32] text-xs font-medium rounded-full">
                        {t('active', language)}
                      </div>
                    )}
                  </div>
                  <button
                    data-testid={`delete-alert-${alert.id}`}
                    onClick={() => handleDeleteAlert(alert.id)}
                    className="p-2 text-[#D32F2F] hover:bg-[#FFEBEE] rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default PriceAlerts;