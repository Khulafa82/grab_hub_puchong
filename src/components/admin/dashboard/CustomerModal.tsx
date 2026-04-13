import { useState, useEffect } from 'react';
import { Customer } from '../../../types';
import { X } from 'lucide-react';
import { supabase } from '../../../lib/supabase';

interface CustomerModalProps {
  customer: Customer;
  onClose: () => void;
  onUpdate: (customerId: string, updates: any) => void;
  isDark: boolean;
}

interface PSVClass {
  id: string;
  class_date: string;
  class_time: string;
  location: string;
  max_capacity: number;
  current_capacity: number;
}

export default function CustomerModal({ customer, onClose, onUpdate, isDark }: CustomerModalProps) {
  const [psvStatus, setPsvStatus] = useState(customer.psvStatus || 'pending');
  const [selectedPsvClassId, setSelectedPsvClassId] = useState<string>('');
  const [psvClasses, setPsvClasses] = useState<PSVClass[]>([]);
  const [psvDate, setPsvDate] = useState(customer.psvDate || '');
  const [psvLocation, setPsvLocation] = useState(customer.psvLocation || '');
  const [insuranceStatus, setInsuranceStatus] = useState(customer.insuranceStatus || 'pending');
  const [insuranceName, setInsuranceName] = useState(customer.insuranceName || '');
  const [insuranceExpiryDate, setInsuranceExpiryDate] = useState(customer.insuranceExpiryDate || '');
  const [overallStatus, setOverallStatus] = useState(customer.overallStatus);
  const [overallStatusLink, setOverallStatusLink] = useState(customer.overallStatusLink || '');
  const [boltUrl, setBoltUrl] = useState(customer.boltUrl || '');
  const [registrationStatus, setRegistrationStatus] = useState(customer.registrationStatus || 'pending');
  const [tripsCompleted, setTripsCompleted] = useState(customer.tripsCompleted || 0);
  const [carStatus, setCarStatus] = useState(customer.carStatus || 'own');
  const [carRentalType, setCarRentalType] = useState(customer.carRentalType || '');
  const [carRentalDate, setCarRentalDate] = useState(customer.carRentalDate || '');
  const [notes, setNotes] = useState(customer.notes || '');

  useEffect(() => {
    loadPsvClasses();
  }, []);

  const loadPsvClasses = async () => {
    const today = new Date();
    const { data } = await supabase
      .from('psv_classes')
      .select('*')
      .gte('class_date', today.toISOString().split('T')[0])
      .order('class_date', { ascending: true });

    if (data) setPsvClasses(data);
  };

  const handlePsvClassChange = (classId: string) => {
    setSelectedPsvClassId(classId);
    const selectedClass = psvClasses.find(c => c.id === classId);
    if (selectedClass) {
      setPsvDate(selectedClass.class_date);
      setPsvLocation(selectedClass.location);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const updates: any = {
      notes,
      overall_status: overallStatus,
      bolt_url: boltUrl,
      registration_status: registrationStatus,
      trips_completed: tripsCompleted,
    };

    if (overallStatus === 'completed' || overallStatus === 'acquired_in_bolt') {
      if (!overallStatusLink) {
        alert('Please provide evidence link for completed/acquired status');
        return;
      }
      updates.overall_status_link = overallStatusLink;
    }

    if (customer.role === 'GrabCar' && customer.hasPSV !== null) {
      updates.psv_status = psvStatus;
      if (psvStatus === 'pending' || psvStatus === 'booked' || psvStatus === 'valid') {
        if (!psvDate || !psvLocation) {
          alert('Please assign customer to a PSV class');
          return;
        }
        updates.psv_date = psvDate;
        updates.psv_location = psvLocation;

        if (selectedPsvClassId) {
          const { error: enrollError } = await supabase
            .from('psv_class_enrollments')
            .upsert({
              psv_class_id: selectedPsvClassId,
              customer_id: customer.id,
              status: 'enrolled'
            }, {
              onConflict: 'psv_class_id,customer_id'
            });

          if (!enrollError) {
            const selectedClass = psvClasses.find(c => c.id === selectedPsvClassId);
            if (selectedClass) {
              await supabase
                .from('psv_classes')
                .update({ current_capacity: selectedClass.current_capacity + 1 })
                .eq('id', selectedPsvClassId);
            }
          }
        }
      }
    }

    if (customer.role === 'GrabCar') {
      updates.insurance_status = insuranceStatus;
      if (!insuranceName || !insuranceExpiryDate) {
        alert('Please provide insurance name and expiry date');
        return;
      }
      updates.insurance_name = insuranceName;
      updates.insurance_expiry_date = insuranceExpiryDate;
    }

    if (customer.role === 'GrabCar' && customer.hasCar !== null) {
      updates.car_status = carStatus;
      if (carStatus === 'rental') {
        if (!carRentalType || !carRentalDate) {
          alert('Please provide car rental type and date');
          return;
        }
        updates.car_rental_type = carRentalType;
        updates.car_rental_date = carRentalDate;
      }
    }

    onUpdate(customer.id, updates);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto`}>
        <div className={`sticky top-0 ${isDark ? 'bg-gray-800' : 'bg-white'} border-b ${isDark ? 'border-gray-700' : 'border-gray-200'} px-6 py-4 flex items-center justify-between`}>
          <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
            Update Customer - {customer.fullName}
          </h2>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Full Name
              </label>
              <input
                type="text"
                value={customer.fullName}
                disabled
                className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-600'}`}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                IC Number
              </label>
              <input
                type="text"
                value={customer.icNumber}
                disabled
                className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-600'}`}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Email
              </label>
              <input
                type="text"
                value={customer.email}
                disabled
                className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-600'}`}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Mobile Number
              </label>
              <input
                type="text"
                value={customer.mobileNumber}
                disabled
                className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-gray-400' : 'bg-gray-100 border-gray-300 text-gray-600'}`}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>Registration Tracking</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Bolt URL
                </label>
                <input
                  type="url"
                  value={boltUrl}
                  onChange={(e) => setBoltUrl(e.target.value)}
                  placeholder="https://..."
                  className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Registration Status
                </label>
                <select
                  value={registrationStatus}
                  onChange={(e) => setRegistrationStatus(e.target.value)}
                  className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Trips Completed
                </label>
                <input
                  type="number"
                  value={tripsCompleted}
                  onChange={(e) => setTripsCompleted(parseInt(e.target.value) || 0)}
                  min="0"
                  className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                />
              </div>
            </div>
          </div>

          {customer.role === 'GrabCar' && customer.hasPSV !== null && (
            <div className="space-y-4">
              <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>PSV License</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    PSV Status
                  </label>
                  <select
                    value={psvStatus}
                    onChange={(e) => setPsvStatus(e.target.value as any)}
                    className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="booked">Booked</option>
                    <option value="valid">Valid</option>
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Assign to PSV Class
                  </label>
                  <select
                    value={selectedPsvClassId}
                    onChange={(e) => handlePsvClassChange(e.target.value)}
                    className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                  >
                    <option value="">Select a PSV Class</option>
                    {psvClasses.map(psvClass => (
                      <option key={psvClass.id} value={psvClass.id}>
                        {psvClass.class_date} at {psvClass.class_time} - {psvClass.location} ({psvClass.current_capacity}/{psvClass.max_capacity})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {psvDate && psvLocation && (
                <div className={`p-3 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-blue-50'}`}>
                  <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    <strong>Assigned Class:</strong> {psvDate} at {psvLocation}
                  </p>
                </div>
              )}
            </div>
          )}

          {customer.role === 'GrabCar' && (
            <div className="space-y-4">
              <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>Insurance</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Insurance Status
                  </label>
                  <select
                    value={insuranceStatus}
                    onChange={(e) => setInsuranceStatus(e.target.value as any)}
                    className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                  >
                    <option value="pending">Pending</option>
                    <option value="valid">Valid</option>
                    <option value="expired">Expired</option>
                  </select>
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Insurance Name
                  </label>
                  <input
                    type="text"
                    value={insuranceName}
                    onChange={(e) => setInsuranceName(e.target.value)}
                    placeholder="e.g., Allianz"
                    className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                  />
                </div>
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Expiry Date
                  </label>
                  <input
                    type="date"
                    value={insuranceExpiryDate}
                    onChange={(e) => setInsuranceExpiryDate(e.target.value)}
                    className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                  />
                </div>
              </div>
            </div>
          )}

          {customer.role === 'GrabCar' && customer.hasCar !== null && (
            <div className="space-y-4">
              <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>Car Status</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Car Status
                  </label>
                  <select
                    value={carStatus}
                    onChange={(e) => setCarStatus(e.target.value as any)}
                    className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                  >
                    <option value="own">Own Car</option>
                    <option value="rental">Car Rental</option>
                  </select>
                </div>
                {carStatus === 'rental' && (
                  <>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        Car Type Wanted
                      </label>
                      <input
                        type="text"
                        value={carRentalType}
                        onChange={(e) => setCarRentalType(e.target.value)}
                        placeholder="e.g., Toyota Vios"
                        className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                      />
                    </div>
                    <div>
                      <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        Expected Rental Date
                      </label>
                      <input
                        type="date"
                        value={carRentalDate}
                        onChange={(e) => setCarRentalDate(e.target.value)}
                        className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="space-y-4">
            <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>Overall Status</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Status
                </label>
                <select
                  value={overallStatus}
                  onChange={(e) => setOverallStatus(e.target.value as any)}
                  className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                >
                  <option value="pending">Pending</option>
                  <option value="acquired_in_bolt">Acquired in Bolt</option>
                  <option value="duplicate">Duplicate</option>
                  <option value="error">Error</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              {(overallStatus === 'completed' || overallStatus === 'acquired_in_bolt') && (
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Evidence Link
                  </label>
                  <input
                    type="url"
                    value={overallStatusLink}
                    onChange={(e) => setOverallStatusLink(e.target.value)}
                    placeholder="https://..."
                    className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                  />
                </div>
              )}
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              placeholder="Add notes about this customer..."
              className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
            />
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className={`px-6 py-2 rounded-lg ${isDark ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Update Customer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
