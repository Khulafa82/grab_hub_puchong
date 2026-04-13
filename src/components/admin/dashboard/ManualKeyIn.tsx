import { useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { CheckCircle } from 'lucide-react';

interface ManualKeyInProps {
  token: string;
  isDark: boolean;
  onSuccess: () => void;
}

const malaysianStates = [
  'Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Penang', 'Perak', 'Perlis', 'Selangor', 'Terengganu',
  'Wilayah Persekutuan Kuala Lumpur', 'Wilayah Persekutuan Labuan', 'Wilayah Persekutuan Putrajaya',
];

export default function ManualKeyIn({ token, isDark, onSuccess }: ManualKeyInProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const [role, setRole] = useState<'GrabCar' | 'GrabFood'>('GrabCar');
  const [location, setLocation] = useState('Klang Valley');
  const [accountStatus, setAccountStatus] = useState<'new' | 'reactivation'>('new');
  const [hasBluIC, setHasBluIC] = useState(true);
  const [licenseType, setLicenseType] = useState<'full' | 'p' | 'none'>('full');
  const [hasCriminalRecord, setHasCriminalRecord] = useState(false);
  const [hasPSV, setHasPSV] = useState(false);
  const [hasCar, setHasCar] = useState(true);
  const [carModel, setCarModel] = useState('');
  const [carYear, setCarYear] = useState('');
  const [hasMotorcycle, setHasMotorcycle] = useState(true);
  const [fullName, setFullName] = useState('');
  const [icNumber, setICNumber] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [state, setState] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const finalData = {
        role,
        location,
        account_status: accountStatus,
        has_blue_ic: hasBluIC,
        license_type: licenseType,
        has_criminal_record: hasCriminalRecord,
        has_psv: role === 'GrabCar' ? hasPSV : null,
        has_car: role === 'GrabCar' ? hasCar : null,
        car_model: role === 'GrabCar' && hasCar ? carModel : null,
        car_year: role === 'GrabCar' && hasCar ? carYear : null,
        has_motorcycle: role === 'GrabFood' ? hasMotorcycle : null,
        full_name: fullName,
        ic_number: icNumber,
        email,
        mobile_number: mobileNumber,
        state,
      };

      const { error } = await supabase.from('customers').insert([finalData]);

      if (error) throw error;

      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        resetForm();
        onSuccess();
      }, 2000);
    } catch (error: any) {
      console.error('Error submitting:', error);
      alert('Failed to submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setRole('GrabCar');
    setLocation('Klang Valley');
    setAccountStatus('new');
    setHasBluIC(true);
    setLicenseType('full');
    setHasCriminalRecord(false);
    setHasPSV(false);
    setHasCar(true);
    setCarModel('');
    setCarYear('');
    setHasMotorcycle(true);
    setFullName('');
    setICNumber('');
    setEmail('');
    setMobileNumber('');
    setState('');
  };

  if (showSuccess) {
    return (
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-12 text-center`}>
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h3 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
          Customer Added Successfully!
        </h3>
      </div>
    );
  }

  return (
    <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
      <h2 className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-gray-800'}`}>
        Manual Customer Registration
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
            >
              <option value="GrabCar">GrabCar</option>
              <option value="GrabFood">GrabFood</option>
            </select>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Location
            </label>
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
            >
              <option value="Klang Valley">Klang Valley</option>
              {role === 'GrabCar' && <option value="Outside Klang Valley">Outside Klang Valley</option>}
            </select>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Account Status
            </label>
            <select
              value={accountStatus}
              onChange={(e) => setAccountStatus(e.target.value as any)}
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
            >
              <option value="new">New Account</option>
              {role === 'GrabCar' && <option value="reactivation">Reactivation</option>}
            </select>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              License Type
            </label>
            <select
              value={licenseType}
              onChange={(e) => setLicenseType(e.target.value as any)}
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
            >
              <option value="full">Full License</option>
              <option value="p">P License</option>
              <option value="none">No License</option>
            </select>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value.toUpperCase())}
              required
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
            />
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              IC Number
            </label>
            <input
              type="text"
              value={icNumber}
              onChange={(e) => setICNumber(e.target.value)}
              required
              maxLength={12}
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
            />
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
            />
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Mobile Number
            </label>
            <input
              type="text"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              required
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
            />
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              State
            </label>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              required
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
            >
              <option value="">Select state</option>
              {malaysianStates.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {role === 'GrabCar' && hasCar && (
            <>
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Car Model
                </label>
                <input
                  type="text"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Car Year
                </label>
                <input
                  type="text"
                  value={carYear}
                  onChange={(e) => setCarYear(e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                />
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting...' : 'Add Customer'}
          </button>
        </div>
      </form>
    </div>
  );
}
