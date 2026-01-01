import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import { sendOTP, verifyOTP } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { t } from '../utils/translations';
import { Smartphone, Lock, User } from 'lucide-react';

const LoginPage = () => {
  const [step, setStep] = useState(1);
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const navigate = useNavigate();
  const { login, language } = useAuth();

  const handleSendOTP = async () => {
    if (mobile.length !== 10) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }

    try {
      const result = await sendOTP(mobile);
      toast.success(`OTP: ${result.otp}`);
      setStep(2);
    } catch (error) {
      toast.error('Failed to send OTP');
    }
  };

  const handleVerifyOTP = async () => {
    if (otp !== '1234') {
      toast.error('Invalid OTP');
      return;
    }

    setStep(3);
  };

  const handleLogin = async () => {
    if (!name.trim()) {
      toast.error('Please enter your name');
      return;
    }

    try {
      const result = await verifyOTP(mobile, otp, 'farmer', name, language);
      login(result.token, result.user);
      toast.success('Login successful!');
      navigate('/');
    } catch (error) {
      toast.error('Login failed');
    }
  };

  return (
    <div data-testid="login-page" className="min-h-screen bg-gradient-to-b from-[#2E7D32] to-[#1B5E20] flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-3xl shadow-2xl p-8 space-y-8 animate-in">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-[#2E7D32] mb-2" style={{fontFamily: 'Manrope'}}>{t('login', language)}</h1>
            <p className="text-[#616161]">{t('welcome', language)}</p>
          </div>

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('enterMobile', language)}</label>
                <div className="relative">
                  <Smartphone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#616161] w-5 h-5" />
                  <Input
                    data-testid="mobile-input"
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="pl-12 h-14 text-lg rounded-xl border-[#C8E6C9] focus:border-[#2E7D32]"
                  />
                </div>
              </div>
              <Button
                data-testid="send-otp-button"
                onClick={handleSendOTP}
                className="w-full h-14 text-lg bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full font-semibold shadow-lg transition-transform active:scale-95"
              >
                {t('sendOTP', language)}
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('enterOTP', language)}</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#616161] w-5 h-5" />
                  <Input
                    data-testid="otp-input"
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="1234"
                    className="pl-12 h-14 text-lg rounded-xl border-[#C8E6C9] focus:border-[#2E7D32]"
                  />
                </div>
                <p className="text-sm text-[#F9A825] mt-2">Demo OTP: 1234</p>
              </div>
              <Button
                data-testid="verify-otp-button"
                onClick={handleVerifyOTP}
                className="w-full h-14 text-lg bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full font-semibold shadow-lg transition-transform active:scale-95"
              >
                {t('verify', language)}
              </Button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">{t('enterName', language)}</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#616161] w-5 h-5" />
                  <Input
                    data-testid="name-input"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('enterName', language)}
                    className="pl-12 h-14 text-lg rounded-xl border-[#C8E6C9] focus:border-[#2E7D32]"
                  />
                </div>
              </div>
              <Button
                data-testid="complete-login-button"
                onClick={handleLogin}
                className="w-full h-14 text-lg bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full font-semibold shadow-lg transition-transform active:scale-95"
              >
                {t('continue', language)}
              </Button>
            </div>
          )}

          <div className="text-center">
            <button
              data-testid="admin-login-link"
              onClick={() => navigate('/admin-login')}
              className="text-[#2E7D32] hover:underline font-medium"
            >
              Admin Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;