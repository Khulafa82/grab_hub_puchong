import React, { useRef, useEffect, useState } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { Shield, AlertCircle } from 'lucide-react';

interface CaptchaProps {
  onVerify: (token: string | null) => void;
}

const DEVELOPMENT_MODE = import.meta.env.VITE_RECAPTCHA_DEV_MODE === 'true';

export const Captcha: React.FC<CaptchaProps> = ({ onVerify }) => {
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const [error, setError] = useState<string>('');
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

  useEffect(() => {
    if (DEVELOPMENT_MODE) {
      onVerify('dev-bypass-token');
      return;
    }

    if (!siteKey || siteKey === 'your_recaptcha_site_key_here') {
      setError('reCAPTCHA not configured. Please add VITE_RECAPTCHA_SITE_KEY to .env');
    }
  }, [siteKey, onVerify]);

  const handleChange = (token: string | null) => {
    setError('');
    onVerify(token);
  };

  const handleExpired = () => {
    onVerify(null);
  };

  const handleError = () => {
    setError('reCAPTCHA error. Please try again.');
    onVerify(null);
  };

  if (DEVELOPMENT_MODE) {
    return (
      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-blue-800 text-sm">Development Mode</p>
            <p className="text-blue-700 text-xs mt-1">
              reCAPTCHA is disabled. Set VITE_RECAPTCHA_DEV_MODE=false to enable.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!siteKey || siteKey === 'your_recaptcha_site_key_here') {
    return (
      <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-lg">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-800 text-sm">reCAPTCHA Not Configured</p>
            <p className="text-amber-700 text-xs mt-1">
              To enable bot protection, get your site key from{' '}
              <a
                href="https://www.google.com/recaptcha/admin"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-medium"
              >
                Google reCAPTCHA
              </a>{' '}
              and add it to your .env file as VITE_RECAPTCHA_SITE_KEY
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-300 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-3">
        <Shield className="w-4 h-4 text-blue-600" />
        <h3 className="text-sm font-semibold text-gray-700">Verify you're not a robot</h3>
      </div>

      <div className="flex justify-center">
        <ReCAPTCHA
          ref={recaptchaRef}
          sitekey={siteKey}
          onChange={handleChange}
          onExpired={handleExpired}
          onError={handleError}
        />
      </div>

      {error && (
        <div className="mt-3 text-sm text-red-600 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
};
