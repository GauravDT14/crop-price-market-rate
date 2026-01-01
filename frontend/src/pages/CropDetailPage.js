import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCrops, getCropPrices, getMandis, getRecommendation } from '../utils/api';
import { t } from '../utils/translations';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowLeft, TrendingUp, TrendingDown, Volume2, Minus } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';

const CropDetailPage = () => {
  const { cropId } = useParams();
  const { language } = useAuth();
  const navigate = useNavigate();
  const [crop, setCrop] = useState(null);
  const [prices, setPrices] = useState([]);
  const [mandis, setMandis] = useState([]);
  const [selectedMandi, setSelectedMandi] = useState('');
  const [recommendation, setRecommendation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [cropId]);

  useEffect(() => {
    if (selectedMandi && cropId) {
      loadRecommendation();
    }
  }, [selectedMandi]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [cropsData, pricesData, mandisData] = await Promise.all([
        getCrops(''),
        getCropPrices(cropId, 30),
        getMandis('')
      ]);
      
      const currentCrop = cropsData.find(c => c.id === cropId);
      setCrop(currentCrop);
      setPrices(pricesData);
      setMandis(mandisData);
      
      if (mandisData.length > 0) {
        setSelectedMandi(mandisData[0].id);
      }
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadRecommendation = async () => {
    try {
      const data = await getRecommendation(cropId, selectedMandi);
      setRecommendation(data);
    } catch (error) {
      console.error('Failed to load recommendation');
    }
  };

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'hi' ? 'hi-IN' : 'en-US';
      window.speechSynthesis.speak(utterance);
      toast.success(t('voiceRead', language));
    } else {
      toast.error('Text-to-speech not supported');
    }
  };

  const currentPrice = prices.filter(p => p.mandi_id === selectedMandi).slice(-1)[0];
  const chartData = prices
    .filter(p => p.mandi_id === selectedMandi)
    .map(p => ({
      date: new Date(p.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
      price: p.price
    }));

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!crop) {
    return <div className="min-h-screen flex items-center justify-center">Crop not found</div>;
  }

  return (
    <div data-testid="crop-detail-page" className="min-h-screen bg-[#F5F5F0] pb-8">
      <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white p-6 rounded-b-3xl shadow-lg">
        <div className="flex items-center gap-4 mb-4">
          <button data-testid="back-button" onClick={() => navigate(-1)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold" style={{fontFamily: 'Manrope'}}>
              {language === 'hi' ? crop.name_hi : crop.name}
            </h1>
            <p className="text-[#C8E6C9] text-sm">{crop.category}</p>
          </div>
        </div>
        <img src={crop.image_url} alt={crop.name} className="w-full h-48 object-cover rounded-2xl mb-4" />
        
        <div className="bg-white/20 backdrop-blur-sm p-4 rounded-2xl">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm text-[#C8E6C9]">{t('today', language)}</div>
              <div className="text-3xl font-bold">₹{currentPrice?.price || 'N/A'}</div>
              <div className="text-sm">{t('perQuintal', language)}</div>
            </div>
            <button
              data-testid="voice-read-button"
              onClick={() => speak(`${language === 'hi' ? crop.name_hi : crop.name} ${t('price', language)} ${currentPrice?.price} ${t('perQuintal', language)}`)}
              className="p-4 bg-[#F9A825] rounded-full hover:bg-[#F57F17] transition-colors btn-voice"
            >
              <Volume2 className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <div className="bg-white p-6 rounded-2xl shadow-md">
          <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('selectMandi', language)}</label>
          <Select value={selectedMandi} onValueChange={setSelectedMandi}>
            <SelectTrigger data-testid="mandi-selector" className="h-12 rounded-xl">
              <SelectValue />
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

        <div className="bg-white p-6 rounded-2xl shadow-md">
          <h2 className="text-xl font-bold text-[#1B1B1B] mb-4" style={{fontFamily: 'Manrope'}}>{t('priceTrend', language)}</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
              <XAxis dataKey="date" stroke="#616161" style={{fontSize: '12px'}} />
              <YAxis stroke="#616161" style={{fontSize: '12px'}} />
              <Tooltip />
              <Line type="monotone" dataKey="price" stroke="#2E7D32" strokeWidth={3} dot={{fill: '#2E7D32', r: 4}} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {recommendation && (
          <div data-testid="recommendation-card" className={`p-6 rounded-2xl shadow-md ${
            recommendation.action === 'sell' ? 'bg-gradient-to-r from-[#2E7D32] to-[#1B5E20]' : 'bg-gradient-to-r from-[#F9A825] to-[#F57F17]'
          } text-white`}>
            <h2 className="text-2xl font-bold mb-4" style={{fontFamily: 'Manrope'}}>{t('recommendation', language)}</h2>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                {recommendation.price_trend === 'rising' && <TrendingUp className="w-8 h-8" />}
                {recommendation.price_trend === 'falling' && <TrendingDown className="w-8 h-8" />}
                {recommendation.price_trend === 'stable' && <Minus className="w-8 h-8" />}
              </div>
              <div className="flex-1">
                <div className="text-3xl font-bold">
                  {recommendation.action === 'sell' ? t('sellNow', language) : t('wait', language)}
                </div>
                <div className="text-sm opacity-90">
                  {t('confidence', language)}: {t(recommendation.confidence, language)}
                </div>
              </div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm p-4 rounded-xl">
              <p className="text-lg">{language === 'hi' ? recommendation.reason_hi : recommendation.reason}</p>
              <div className="mt-3 text-sm opacity-90">
                {t('priceTrend', language)}: {t(recommendation.price_trend, language)} ({recommendation.price_change_pct > 0 ? '+' : ''}{recommendation.price_change_pct}%)
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CropDetailPage;