import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Globe } from 'lucide-react';

const WelcomePage = () => {
  const [selectedLang, setSelectedLang] = useState('en');
  const navigate = useNavigate();

  const handleContinue = () => {
    localStorage.setItem('language', selectedLang);
    navigate('/login');
  };

  return (
    <div data-testid="welcome-page" className="min-h-screen bg-gradient-to-b from-[#2E7D32] to-[#1B5E20] flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-3xl shadow-2xl p-8 space-y-8 animate-in">
          <div className="text-center space-y-4">
            <div className="w-24 h-24 mx-auto bg-[#F9A825] rounded-full flex items-center justify-center mb-4">
              <Globe className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-[#2E7D32]" style={{fontFamily: 'Manrope'}}>Smart Kisan</h1>
            <p className="text-lg text-[#616161]">अपनी भाषा चुनें | Select Your Language</p>
          </div>

          <div className="space-y-4">
            <button
              data-testid="language-english"
              onClick={() => setSelectedLang('en')}
              className={`w-full p-6 rounded-2xl border-2 transition-all ${
                selectedLang === 'en'
                  ? 'border-[#2E7D32] bg-[#E8F5E9] shadow-md'
                  : 'border-[#E0E0E0] bg-white hover:border-[#8BC34A]'
              }`}
            >
              <div className="text-2xl font-semibold text-[#1B1B1B]">English</div>
            </button>

            <button
              data-testid="language-hindi"
              onClick={() => setSelectedLang('hi')}
              className={`w-full p-6 rounded-2xl border-2 transition-all ${
                selectedLang === 'hi'
                  ? 'border-[#2E7D32] bg-[#E8F5E9] shadow-md'
                  : 'border-[#E0E0E0] bg-white hover:border-[#8BC34A]'
              }`}
            >
              <div className="text-2xl font-semibold text-[#1B1B1B]">हिंदी</div>
            </button>
          </div>

          <Button
            data-testid="continue-button"
            onClick={handleContinue}
            className="w-full h-14 text-lg bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full font-semibold shadow-lg transition-transform active:scale-95"
          >
            {selectedLang === 'hi' ? 'जारी रखें' : 'Continue'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WelcomePage;