import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCrops } from '../utils/api';
import { t } from '../utils/translations';
import { Input } from '../components/ui/input';
import { ArrowLeft, Search } from 'lucide-react';
import { toast } from 'sonner';

const CropListPage = () => {
  const { language } = useAuth();
  const navigate = useNavigate();
  const [crops, setCrops] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCrops();
  }, [search]);

  const loadCrops = async () => {
    try {
      setLoading(true);
      const data = await getCrops(search);
      setCrops(data);
    } catch (error) {
      toast.error('Failed to load crops');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="crop-list-page" className="min-h-screen bg-[#F5F5F0]">
      <div className="bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white p-6 rounded-b-3xl shadow-lg">
        <div className="flex items-center gap-4 mb-6">
          <button data-testid="back-button" onClick={() => navigate(-1)} className="p-2 hover:bg-white/20 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl font-bold" style={{fontFamily: 'Manrope'}}>{t('crops', language)}</h1>
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-[#616161]" />
          <Input
            data-testid="search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchCrop', language)}
            className="pl-12 h-12 rounded-full bg-white border-none"
          />
        </div>
      </div>

      <div className="p-6 space-y-4 max-w-4xl mx-auto">
        {loading ? (
          <div className="text-center py-8 text-[#616161]">Loading...</div>
        ) : crops.length === 0 ? (
          <div className="text-center py-8 text-[#616161]">No crops found</div>
        ) : (
          crops.map((crop) => (
            <div
              data-testid={`crop-item-${crop.id}`}
              key={crop.id}
              onClick={() => navigate(`/crops/${crop.id}`)}
              className="bg-white p-4 rounded-2xl shadow-md hover:shadow-lg transition-all cursor-pointer card-hover flex items-center gap-4"
            >
              <img src={crop.image_url} alt={crop.name} className="w-20 h-20 object-cover rounded-xl" />
              <div className="flex-1">
                <div className="text-lg font-semibold text-[#1B1B1B]" style={{fontFamily: 'Manrope'}}>
                  {language === 'hi' ? crop.name_hi : crop.name}
                </div>
                <div className="text-sm text-[#616161]">{crop.category}</div>
              </div>
              <div className="text-[#2E7D32] font-semibold">→</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CropListPage;