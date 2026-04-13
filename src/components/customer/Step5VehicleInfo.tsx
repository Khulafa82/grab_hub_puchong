import { CheckCircle2, XCircle } from 'lucide-react';
import { useState } from 'react';
import { UserRole } from '../../types';

interface Step5Props {
  userRole: UserRole;
  onComplete: (data: any) => void;
  onBack: () => void;
}

export default function Step5VehicleInfo({ userRole, onComplete, onBack }: Step5Props) {
  const isGrabCar = userRole === 'GrabCar';

  const [hasPSV, setHasPSV] = useState<boolean | null>(null);
  const [hasCar, setHasCar] = useState<boolean | null>(null);
  const [carModel, setCarModel] = useState('');
  const [carYear, setCarYear] = useState('');
  const [hasMotorcycle, setHasMotorcycle] = useState<boolean | null>(null);

  const handleNext = () => {
    if (isGrabCar) {
      if (hasPSV === null || hasCar === null) {
        alert('Please answer all questions');
        return;
      }

      if (hasCar && (!carModel || !carYear)) {
        alert('Please provide car details');
        return;
      }

      onComplete({
        hasPSV,
        hasCar,
        carModel: hasCar ? carModel : undefined,
        carYear: hasCar ? carYear : undefined,
        hasMotorcycle: null,
      });
    } else {
      if (hasMotorcycle === null) {
        alert('Please answer the question');
        return;
      }

      onComplete({
        hasPSV: null,
        hasCar: null,
        hasMotorcycle,
      });
    }
  };

  if (!isGrabCar) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold text-center mb-2">Step 5: Vehicle Information</h2>
        <p className="text-center text-gray-600 mb-12">Tell us about your motorcycle</p>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            Do you own a motorcycle?
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setHasMotorcycle(true)}
              className={`p-6 rounded-xl border-2 transition-all ${
                hasMotorcycle === true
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
              onClick={() => setHasMotorcycle(false)}
              className={`p-6 rounded-xl border-2 transition-all ${
                hasMotorcycle === false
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

        <div className="flex justify-center gap-4 mt-8">
          <button
            onClick={onBack}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
          >
            Back
          </button>
          <button
            onClick={handleNext}
            className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
          >
            Next
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold text-center mb-2">Step 5: PSV License & Vehicle Information</h2>
      <p className="text-center text-gray-600 mb-12">Tell us about your PSV and car</p>

      <div className="space-y-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h3 className="text-xl font-bold text-gray-800 mb-6">
            Do you have a PSV (Public Service Vehicle) License?
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setHasPSV(true)}
              className={`p-6 rounded-xl border-2 transition-all ${
                hasPSV === true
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
              onClick={() => setHasPSV(false)}
              className={`p-6 rounded-xl border-2 transition-all ${
                hasPSV === false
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
            Do you have a car available for GrabCar?
          </h3>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <button
              onClick={() => setHasCar(true)}
              className={`p-6 rounded-xl border-2 transition-all ${
                hasCar === true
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
              onClick={() => setHasCar(false)}
              className={`p-6 rounded-xl border-2 transition-all ${
                hasCar === false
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

          {hasCar === true && (
            <div className="space-y-4 mt-6 p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Car Model
                </label>
                <input
                  type="text"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  placeholder="e.g., Toyota Vios"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Year of Manufacture/Purchase
                </label>
                <input
                  type="text"
                  value={carYear}
                  onChange={(e) => setCarYear(e.target.value)}
                  placeholder="e.g., 2020"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          )}

          {hasCar === false && (
            <p className="text-sm text-gray-600 mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              You may need to apply for car rental services.
            </p>
          )}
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
          className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
        >
          Next
        </button>
      </div>
    </div>
  );
}
