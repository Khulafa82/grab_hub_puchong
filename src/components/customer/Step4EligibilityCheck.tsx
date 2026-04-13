import { CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { LicenseType, UserRole } from '../../types';

interface Step4Props {
  userRole: UserRole;
  onComplete: (data: { hasBluIC: boolean; licenseType: LicenseType; hasCriminalRecord: boolean }) => void;
  onBack: () => void;
}

export default function Step4EligibilityCheck({ userRole, onComplete, onBack }: Step4Props) {
  const [hasBluIC, setHasBluIC] = useState<boolean | null>(null);
  const [licenseType, setLicenseType] = useState<LicenseType | null>(null);
  const [hasCriminalRecord, setHasCriminalRecord] = useState<boolean | null>(null);

  const isGrabFood = userRole === 'GrabFood';

  const canProceed = () => {
    if (!hasBluIC) return false;
    if (hasCriminalRecord === true) return false;

    if (isGrabFood) {
      return licenseType === 'full' || licenseType === 'p';
    } else {
      return licenseType === 'full';
    }
  };

  const handleNext = () => {
    if (hasBluIC === null || licenseType === null || hasCriminalRecord === null) {
      alert('Please answer all questions');
      return;
    }

    if (!canProceed()) {
      alert('Sorry, you do not meet the eligibility requirements for Grab registration.');
      return;
    }

    onComplete({ hasBluIC, licenseType, hasCriminalRecord });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold text-center mb-2">Step 4: Eligibility Check</h2>
      <p className="text-center text-gray-600 mb-12">Please answer the following questions</p>

      <div className="space-y-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            1. Are you a Malaysian citizen with a Blue IC?
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setHasBluIC(true)}
              className={`p-6 rounded-xl border-2 transition-all ${
                hasBluIC === true
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-300 hover:border-green-300'
              }`}
            >
              <div className="flex items-center justify-center space-x-3">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <span className="font-semibold">Yes</span>
              </div>
            </button>
            <button
              onClick={() => setHasBluIC(false)}
              className={`p-6 rounded-xl border-2 transition-all ${
                hasBluIC === false
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300 hover:border-red-300'
              }`}
            >
              <div className="flex items-center justify-center space-x-3">
                <XCircle className="w-6 h-6 text-red-600" />
                <span className="font-semibold">No</span>
              </div>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            2. Do you have a valid Driving License?
          </h3>
          <div className="grid grid-cols-1 gap-4">
            <button
              onClick={() => setLicenseType('full')}
              className={`p-6 rounded-xl border-2 transition-all ${
                licenseType === 'full'
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-300 hover:border-green-300'
              }`}
            >
              <div className="flex items-center justify-center space-x-3">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <span className="font-semibold">I have a Full License (CDL)</span>
              </div>
            </button>
            <button
              onClick={() => setLicenseType('p')}
              className={`p-6 rounded-xl border-2 transition-all ${
                licenseType === 'p'
                  ? isGrabFood ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <div className="flex items-center justify-center space-x-3">
                {isGrabFood ? (
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600" />
                )}
                <span className="font-semibold">I only have a P License</span>
                {isGrabFood && <span className="text-sm text-gray-600">(Accepted for GrabFood)</span>}
              </div>
            </button>
            <button
              onClick={() => setLicenseType('none')}
              className={`p-6 rounded-xl border-2 transition-all ${
                licenseType === 'none'
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300 hover:border-red-300'
              }`}
            >
              <div className="flex items-center justify-center space-x-3">
                <XCircle className="w-6 h-6 text-red-600" />
                <span className="font-semibold">I don't have a license</span>
              </div>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            3. Do you have any criminal record or issues?
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setHasCriminalRecord(false)}
              className={`p-6 rounded-xl border-2 transition-all ${
                hasCriminalRecord === false
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-300 hover:border-green-300'
              }`}
            >
              <div className="flex items-center justify-center space-x-3">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
                <span className="font-semibold">No, I am clean</span>
              </div>
            </button>
            <button
              onClick={() => setHasCriminalRecord(true)}
              className={`p-6 rounded-xl border-2 transition-all ${
                hasCriminalRecord === true
                  ? 'border-red-500 bg-red-50'
                  : 'border-gray-300 hover:border-red-300'
              }`}
            >
              <div className="flex items-center justify-center space-x-3">
                <XCircle className="w-6 h-6 text-red-600" />
                <span className="font-semibold">Yes, I have a record</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-4 mt-8">
        <button
          onClick={onBack}
          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
        >
          Back
        </button>
        <button
          onClick={handleNext}
          className={`px-8 py-3 rounded-lg transition-colors font-medium ${
            canProceed()
              ? 'bg-blue-500 text-white hover:bg-blue-600'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Next
        </button>
      </div>
    </div>
  );
}
