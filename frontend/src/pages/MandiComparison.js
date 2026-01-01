import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCrops, getMandis, comparePrices } from '../utils/api';
import { t } from '../utils/translations';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { ArrowLeft, Trophy } from 'lucide-react';
import { toast } from 'sonner';

const MandiComparison = () => {
  const { language } = useAuth();
  const navigate = useNavigate();
  const [crops, setCrops] = useState([]);
  const [mandis, setMandis] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedMandis, setSelectedMandis] = useState([]);
  const [comparisonResult, setComparisonResult] = useState(null);
  const [loading, setLoading] = useState(false);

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

  const toggleMandi = (mandiId) => {
    setSelectedMandis(prev => 
      prev.includes(mandiId)
        ? prev.filter(id => id !== mandiId)
        : [...prev, mandiId]
    );
  };

  const handleCompare = async () => {
    if (!selectedCrop) {
      toast.error('Please select a crop');
      return;
    }
    if (selectedMandis.length < 2) {
      toast.error('Please select at least 2 mandis');
      return;
    }

    try {
      setLoading(true);
      const result = await comparePrices(selectedCrop, selectedMandis.join(','));
      setComparisonResult(result);
      toast.success('Comparison complete');
    } catch (error) {
      toast.error('Failed to compare prices');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="mandi-comparison-page" className="min-h-screen bg-[#F5F5F0] pb-8">
      <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white p-6 rounded-b-3xl shadow-lg">
        <div className="flex items-center gap-4">
          <button data-testid="back-button" onClick={() => navigate(-1)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold" style={{fontFamily: 'Manrope'}}>{t('compareMandis', language)}</h1>
        </div>
      </div>

      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <div className="bg-white p-6 rounded-2xl shadow-md space-y-4">
          <div>
            <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('selectCrop', language)}</label>
            <Select value={selectedCrop} onValueChange={setSelectedCrop}>
              <SelectTrigger data-testid="crop-selector" className="h-12 rounded-xl">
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
            <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('selectMandis', language)}</label>
            <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto">
              {mandis.map(mandi => (
                <div
                  key={mandi.id}
                  data-testid={`mandi-checkbox-${mandi.id}`}
                  onClick={() => toggleMandi(mandi.id)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    selectedMandis.includes(mandi.id)
                      ? 'border-[#2E7D32] bg-[#E8F5E9]'
                      : 'border-[#E0E0E0] hover:border-[#8BC34A]'
                  }`}
                >
                  <div className="font-medium text-[#1B1B1B]">
                    {language === 'hi' ? mandi.name_hi : mandi.name}
                  </div>
                  <div className="text-sm text-[#616161]">{mandi.district}, {mandi.state}</div>
                </div>
              ))}
            </div>
          </div>

          <Button
            data-testid="compare-button"
            onClick={handleCompare}
            disabled={loading}
            className="w-full h-12 bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full font-semibold"
          >
            {loading ? 'Comparing...' : t('compare', language)}
          </Button>
        </div>

        {comparisonResult && comparisonResult.prices.length > 0 && (
          <div className="space-y-4">
            {comparisonResult.best_price && (
              <div data-testid="best-price-card" className="bg-gradient-to-r from-[#F9A825] to-[#F57F17] text-white p-6 rounded-2xl shadow-lg">
                <div className="flex items-center gap-3 mb-3">
                  <Trophy className="w-8 h-8" />
                  <h2 className="text-2xl font-bold" style={{fontFamily: 'Manrope'}}>{t('bestPrice', language)}</h2>
                </div>
                <div className="text-4xl font-bold mb-2">₹{comparisonResult.best_price.price}</div>
                <div className="text-lg">
                  {t('at', language)} {language === 'hi' ? comparisonResult.best_price.mandi_name_hi : comparisonResult.best_price.mandi_name}
                </div>
              </div>
            )}

            <div className="bg-white p-6 rounded-2xl shadow-md">
              <h3 className="text-xl font-bold text-[#1B1B1B] mb-4" style={{fontFamily: 'Manrope'}}>All Prices</h3>
              <div className="space-y-3">
                {comparisonResult.prices.map((price, index) => (
                  <div
                    key={index}
                    data-testid={`price-comparison-${price.mandi_id}`}
                    className={`p-4 rounded-xl ${
                      price.mandi_id === comparisonResult.best_price?.mandi_id
                        ? 'bg-[#FFF8E1] border-2 border-[#F9A825]'
                        : 'bg-[#F5F5F0]'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-semibold text-[#1B1B1B]">
                          {language === 'hi' ? price.mandi_name_hi : price.mandi_name}
                        </div>
                        <div className="text-sm text-[#616161]">{price.date}</div>
                      </div>
                      <div className="text-2xl font-bold text-[#2E7D32]">₹{price.price}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MandiComparison;