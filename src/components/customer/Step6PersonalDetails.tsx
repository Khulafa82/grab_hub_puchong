import { useState } from 'react';

interface Step6Props {
  onSubmit: (data: {
    fullName: string;
    icNumber: string;
    email: string;
    mobileNumber: string;
    state: string;
  }) => void;
  onBack: () => void;
  isSubmitting: boolean;
}

const malaysianStates = [
  'Johor',
  'Kedah',
  'Kelantan',
  'Melaka',
  'Negeri Sembilan',
  'Pahang',
  'Penang',
  'Perak',
  'Perlis',
  'Selangor',
  'Terengganu',
  'Wilayah Persekutuan Kuala Lumpur',
  'Wilayah Persekutuan Labuan',
  'Wilayah Persekutuan Putrajaya',
];

export default function Step6PersonalDetails({ onSubmit, onBack, isSubmitting }: Step6Props) {
  const [fullName, setFullName] = useState('');
  const [icNumber, setICNumber] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [state, setState] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!/^\d{12}$/.test(icNumber)) {
      alert('IC Number must be exactly 12 digits without dashes');
      return;
    }

    if (!/.+@gmail\.com$/.test(email)) {
      alert('Please provide a valid Gmail address');
      return;
    }

    if (!/^601\d{7,9}$/.test(mobileNumber)) {
      alert('Mobile number must start with 601 followed by 7-9 digits');
      return;
    }

    if (!state) {
      alert('Please select your state');
      return;
    }

    onSubmit({ fullName, icNumber, email, mobileNumber, state });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h2 className="text-3xl font-bold text-center mb-2">Step 6: Personal Information</h2>
      <p className="text-center text-gray-600 mb-8">
        Please provide your personal information accurately as per your official identification documents
      </p>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Name (as per IC) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value.toUpperCase())}
            placeholder="AHMAD BIN ALI"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase"
          />
          <p className="text-xs text-gray-500 mt-1">
            Enter your full name exactly as it appears on your MyKad / IC
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            IC Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={icNumber}
            onChange={(e) => setICNumber(e.target.value.replace(/\D/g, ''))}
            placeholder="990101145678"
            maxLength={12}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Enter your 12-digit IC number without dashes
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="yourname@gmail.com"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Provide a valid Gmail address for communication
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Mobile Number <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
            placeholder="60123456789"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Enter your mobile number starting with '601'
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            State <span className="text-red-500">*</span>
          </label>
          <select
            value={state}
            onChange={(e) => setState(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select your state</option>
            {malaysianStates.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={onBack}
            disabled={isSubmitting}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium disabled:opacity-50"
          >
            Back
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-8 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Registration'}
          </button>
        </div>
      </form>
    </div>
  );
}
