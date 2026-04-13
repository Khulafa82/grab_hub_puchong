import { UserPlus, Car, Bike } from 'lucide-react';
import { AccountStatus, UserRole } from '../../types';

interface Step3Props {
  userRole: UserRole;
  onSelect: (status: AccountStatus) => void;
  onBack: () => void;
}

export default function Step3AccountStatus({ userRole, onSelect, onBack }: Step3Props) {
  const isGrabFood = userRole === 'GrabFood';
  const isGrabCar = userRole === 'GrabCar';

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold text-center mb-2">Step 3: Account Status</h2>
      <p className="text-center text-gray-600 mb-12">Are you new or reactivating?</p>

      <div className={`grid ${isGrabCar ? 'md:grid-cols-2' : 'md:grid-cols-1'} gap-8 max-w-3xl mx-auto`}>
        <button
          onClick={() => onSelect('new')}
          className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all p-8 border-2 border-transparent hover:border-blue-500"
        >
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
              <UserPlus className="w-10 h-10 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800">
              New Account {isGrabCar ? '(GrabCar)' : isGrabFood ? '(GrabFood)' : ''}
            </h3>
            <p className="text-sm text-gray-600">
              You have never registered as a Grab Driver/Rider before.
            </p>
          </div>
        </button>

        {isGrabCar && (
          <button
            onClick={() => onSelect('reactivation')}
            className="group bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all p-8 border-2 border-transparent hover:border-yellow-500"
          >
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <Car className="w-10 h-10 text-yellow-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Reactivation (GrabCar)</h3>
              <p className="text-sm text-gray-600">
                Reactivate your GrabCar account. Eligible only if inactive more than 6 months.
              </p>
            </div>
          </button>
        )}

        {isGrabFood && (
          <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 text-center">
            <Bike className="w-12 h-12 text-blue-600 mx-auto mb-3" />
            <h4 className="font-bold text-gray-800 mb-2">Need to Reactivate?</h4>
            <p className="text-sm text-gray-700">
              GrabFood riders can reactivate by downloading the Grab Driver app or visiting Grab HQ for assistance.
            </p>
          </div>
        )}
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
