import { Car, Bike } from 'lucide-react';
import { UserRole } from '../../types';
import { Captcha } from '../common/Captcha';
import { useState } from 'react';

interface Step1Props {
  onSelect: (role: UserRole) => void;
}

export default function Step1RoleSelection({ onSelect }: Step1Props) {
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  const handleRoleSelect = (role: UserRole) => {
    if (!captchaToken) {
      alert('Please complete the verification first');
      return;
    }
    onSelect(role);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fadeIn">
      <h2 className="text-4xl font-bold text-center mb-3 bg-gradient-to-r from-emerald-300 to-teal-300 bg-clip-text text-transparent">
        Step 1: Choose Registration Type
      </h2>
      <p className="text-center text-gray-300 mb-8 text-lg">Select the service you want to provide</p>

      <div className="max-w-md mx-auto mb-8">
        <Captcha onVerify={setCaptchaToken} />
      </div>

      <p className="text-center text-gray-400 mb-12 text-sm">Complete verification above to continue</p>

      <div className="grid md:grid-cols-2 gap-8">
        <button
          onClick={() => handleRoleSelect('GrabCar')}
          disabled={!captchaToken}
          className={`group bg-gradient-to-br from-white to-blue-50 rounded-3xl shadow-2xl transition-all duration-300 p-10 border-2 border-transparent ${
            captchaToken
              ? 'hover:shadow-blue-500/20 hover:border-blue-400 hover:-translate-y-2 cursor-pointer'
              : 'opacity-50 cursor-not-allowed'
          } transform`}
        >
          <div className="flex flex-col items-center text-center space-y-5">
            <div className="w-24 h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-xl">
              <Car className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
              GrabCar Driver
            </h3>
            <p className="text-gray-700 leading-relaxed">
              Earn income by driving passengers using your own or someone else's car.
            </p>
            <div className="mt-4 px-6 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
              Start Earning Today
            </div>
          </div>
        </button>

        <button
          onClick={() => handleRoleSelect('GrabFood')}
          disabled={!captchaToken}
          className={`group bg-gradient-to-br from-white to-emerald-50 rounded-3xl shadow-2xl transition-all duration-300 p-10 border-2 border-transparent ${
            captchaToken
              ? 'hover:shadow-emerald-500/20 hover:border-emerald-400 hover:-translate-y-2 cursor-pointer'
              : 'opacity-50 cursor-not-allowed'
          } transform`}
        >
          <div className="flex flex-col items-center text-center space-y-5">
            <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-xl">
              <Bike className="w-12 h-12 text-white" />
            </div>
            <h3 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-800 bg-clip-text text-transparent">
              GrabFood Rider
            </h3>
            <p className="text-gray-700 leading-relaxed">
              Earn income by delivering food. Only Klang Valley is supported in this hub.
            </p>
            <div className="mt-4 px-6 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold">
              Klang Valley Only
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}
