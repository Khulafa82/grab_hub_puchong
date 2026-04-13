import { Building2, MapPin, Globe } from 'lucide-react';
import { Location, UserRole } from '../../types';

interface Step2Props {
  userRole: UserRole;
  onSelect: (location: Location) => void;
  onBack: () => void;
}

export default function Step2LocationSelection({ userRole, onSelect, onBack }: Step2Props) {
  const isGrabFood = userRole === 'GrabFood';
  const isGrabCar = userRole === 'GrabCar';

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold text-center mb-2">Step 2: Operating Location</h2>
      <p className="text-center text-gray-600 mb-12">Select where you want to operate</p>

      <div className="grid md:grid-cols-3 gap-8">
        <button
          onClick={() => onSelect('Klang Valley')}
          className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all p-8 border-2 border-transparent hover:border-green-500"
        >
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <Building2 className="w-10 h-10 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">Klang Valley</h3>
            <p className="text-sm text-gray-600">
              For customers located in Kuala Lumpur and Selangor areas.
            </p>
          </div>
        </button>

        <button
          onClick={() => !isGrabFood && onSelect('Outside Klang Valley')}
          disabled={isGrabFood}
          className={`group bg-white rounded-2xl shadow-lg transition-all p-8 border-2 ${
            isGrabFood
              ? 'opacity-70 cursor-not-allowed border-gray-300'
              : 'hover:shadow-xl border-transparent hover:border-yellow-500'
          }`}
        >
          <div className="flex flex-col items-center text-center space-y-4">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center transition-transform ${
              isGrabFood ? 'bg-gray-100' : 'bg-yellow-100 group-hover:scale-110'
            }`}>
              <MapPin className={`w-10 h-10 ${isGrabFood ? 'text-gray-400' : 'text-yellow-600'}`} />
            </div>
            <h3 className="text-xl font-bold text-gray-800">Outside Klang Valley</h3>
            <p className="text-sm text-gray-600">
              {isGrabFood
                ? 'Apply at Grab Hub Puchong for Klang Valley only. Complete 30 trips in KL/Selangor, then you can operate Outside Klang Valley.'
                : 'For customers located in other states within Peninsular Malaysia.'}
            </p>
          </div>
        </button>

        <button
          onClick={() => isGrabCar && onSelect('Sabah & Sarawak')}
          disabled={isGrabFood}
          className={`group bg-white rounded-2xl shadow-lg transition-all p-8 border-2 ${
            isGrabFood
              ? 'opacity-70 cursor-not-allowed border-gray-300'
              : 'hover:shadow-xl border-transparent hover:border-blue-500'
          }`}
        >
          <div className="flex flex-col items-center text-center space-y-4">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center transition-transform ${
              isGrabFood ? 'bg-gray-100' : 'bg-blue-100 group-hover:scale-110'
            }`}>
              <Globe className={`w-10 h-10 ${isGrabFood ? 'text-gray-400' : 'text-blue-600'}`} />
            </div>
            <h3 className="text-xl font-bold text-gray-800">Sabah & Sarawak</h3>
            <p className="text-sm text-gray-600">
              {isGrabFood
                ? 'Not available for GrabFood riders'
                : 'For customers located in East Malaysia.'}
            </p>
          </div>
        </button>
      </div>

      <div className="flex justify-center mt-8">
        <button
          onClick={onBack}
          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
        >
          Back
        </button>
      </div>
    </div>
  );
}
