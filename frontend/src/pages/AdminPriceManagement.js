import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCrops, getMandis, addPrice } from '../utils/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

const AdminPriceManagement = () => {
  const { language } = useAuth();
  const navigate = useNavigate();
  const [crops, setCrops] = useState([]);
  const [mandis, setMandis] = useState([]);
  const [formData, setFormData] = useState({
    crop_id: '',
    mandi_id: '',
    price: '',
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [cropsData, mandisData] = await Promise.all([
        getCrops(''),
        getMandis('')
      ]);
      setCrops(cropsData);
      setMandis(mandisData);
    } catch (error) {
      toast.error('Failed to load data');
    }
  };

  const handleSubmit = async () => {
    if (Object.values(formData).some(v => !v)) {
      toast.error('Please fill all fields');
      return;
    }

    try {
      await addPrice(formData.crop_id, formData.mandi_id, parseFloat(formData.price), formData.date);
      toast.success('Price added successfully');
      setFormData({
        crop_id: '',
        mandi_id: '',
        price: '',
        date: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      toast.error('Failed to add price');
    }
  };

  return (
    <div data-testid="admin-price-management-page" className="min-h-screen bg-[#F5F5F0]">
      <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white p-6 rounded-b-3xl shadow-lg">
        <div className="flex items-center gap-4">
          <button data-testid="back-button" onClick={() => navigate(-1)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold" style={{fontFamily: 'Manrope'}}>Manage Prices</h1>
        </div>
      </div>

      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <div className="bg-white p-6 rounded-2xl shadow-md space-y-4">
          <h2 className="text-xl font-bold text-[#1B1B1B]" style={{fontFamily: 'Manrope'}}>Add New Price</h2>
          
          <div>
            <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">Select Crop</label>
            <Select value={formData.crop_id} onValueChange={(value) => setFormData({...formData, crop_id: value})}>
              <SelectTrigger data-testid="admin-crop-selector" className="h-12 rounded-xl">
                <SelectValue placeholder="Select Crop" />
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
            <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">Select Mandi</label>
            <Select value={formData.mandi_id} onValueChange={(value) => setFormData({...formData, mandi_id: value})}>
              <SelectTrigger data-testid="admin-mandi-selector" className="h-12 rounded-xl">
                <SelectValue placeholder="Select Mandi" />
              </SelectTrigger>
              <SelectContent>
                {mandis.map(mandi => (
                  <SelectItem key={mandi.id} value={mandi.id}>
                    {language === 'hi' ? mandi.name_hi : mandi.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">Price (per Quintal)</label>
            <Input
              data-testid="price-input"
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})}
              placeholder="e.g., 2500"
              className="h-12 rounded-xl"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">Date</label>
            <Input
              data-testid="date-input"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              className="h-12 rounded-xl"
            />
          </div>

          <Button
            data-testid="submit-price-button"
            onClick={handleSubmit}
            className="w-full h-12 bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full font-semibold"
          >
            Add Price
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdminPriceManagement;