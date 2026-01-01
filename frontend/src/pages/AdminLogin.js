import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import { verifyOTP } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock } from 'lucide-react';

const AdminLogin = () => {
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSendOTP = () => {
    if (mobile.length !== 10) {
      toast.error('Please enter a valid 10-digit mobile number');
      return;
    }
    toast.success('OTP: 1234');
    setStep(2);
  };

  const handleLogin = async () => {
    if (otp !== '1234') {
      toast.error('Invalid OTP');
      return;
    }

    try {
      const result = await verifyOTP(mobile, otp, 'admin', 'Admin User', 'en');
      login(result.token, result.user);
      toast.success('Admin login successful!');
      navigate('/admin');
    } catch (error) {
      toast.error('Login failed');
    }
  };

  return (
    <div data-testid="admin-login-page" className="min-h-screen bg-gradient-to-b from-[#2E7D32] to-[#1B5E20] flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-3xl shadow-2xl p-8 space-y-8 animate-in">
          <div className="text-center">
            <div className="w-20 h-20 mx-auto bg-[#F9A825] rounded-full flex items-center justify-center mb-4">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-[#2E7D32]" style={{fontFamily: 'Manrope'}}>Admin Login</h1>
            <p className="text-[#616161] mt-2">Access administrative panel</p>
          </div>

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">Admin Mobile Number</label>
                <Input
                  data-testid="admin-mobile-input"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="9999999999"
                  className="h-14 text-lg rounded-xl border-[#C8E6C9] focus:border-[#2E7D32]"
                />
                <p className="text-sm text-[#F9A825] mt-2">Demo Admin: 9999999999</p>
              </div>
              <Button
                data-testid="admin-send-otp-button"
                onClick={handleSendOTP}
                className="w-full h-14 text-lg bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full font-semibold shadow-lg transition-transform active:scale-95"
              >
                Send OTP
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-[#1B1B1B] mb-2 block">Enter OTP</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#616161] w-5 h-5" />
                  <Input
                    data-testid="admin-otp-input"
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="1234"
                    className="pl-12 h-14 text-lg rounded-xl border-[#C8E6C9] focus:border-[#2E7D32]"
                  />
                </div>
                <p className="text-sm text-[#F9A825] mt-2">OTP: 1234</p>
              </div>
              <Button
                data-testid="admin-verify-button"
                onClick={handleLogin}
                className="w-full h-14 text-lg bg-[#2E7D32] hover:bg-[#1B5E20] text-white rounded-full font-semibold shadow-lg transition-transform active:scale-95"
              >
                Login as Admin
              </Button>
            </div>
          )}

          <div className="text-center">
            <button
              data-testid="back-to-farmer-login"
              onClick={() => navigate('/login')}
              className="text-[#2E7D32] hover:underline font-medium"
            >
              Back to Farmer Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;