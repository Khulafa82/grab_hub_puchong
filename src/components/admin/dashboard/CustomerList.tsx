import { Customer } from '../../../types';
import { MessageCircle, Eye } from 'lucide-react';

interface CustomerListProps {
  customers: Customer[];
  onSelectCustomer: (customer: Customer) => void;
  onContact: (customerId: string, notes: string) => void;
  isLoading: boolean;
  isDark: boolean;
}

export default function CustomerList({
  customers,
  onSelectCustomer,
  onContact,
  isLoading,
  isDark
}: CustomerListProps) {
  const handleWhatsAppContact = (customer: Customer) => {
    const message = encodeURIComponent(`Hello ${customer.fullName}, this is from Grab Hub Puchong regarding your ${customer.role} registration.`);
    const whatsappUrl = `https://wa.me/${customer.mobileNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank');
    onContact(customer.id, 'Contacted via WhatsApp');
  };

  if (isLoading) {
    return (
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6 text-center`}>
        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Loading customers...</p>
      </div>
    );
  }

  if (customers.length === 0) {
    return (
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6 text-center`}>
        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>No customers found</p>
      </div>
    );
  }

  return (
    <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow overflow-hidden`}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className={isDark ? 'bg-gray-700' : 'bg-gray-50'}>
            <tr>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                Name
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                Role
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                Location
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                Admin Incharge
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                Contact Status
              </th>
              <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDark ? 'divide-gray-700' : 'divide-gray-200'}`}>
            {customers.map((customer) => (
              <tr key={customer.id} className={isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                <td className={`px-6 py-4 whitespace-nowrap ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  <div className="font-medium">{customer.fullName}</div>
                  <div className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{customer.email}</div>
                </td>
                <td className={`px-6 py-4 whitespace-nowrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {customer.role}
                </td>
                <td className={`px-6 py-4 whitespace-nowrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {customer.location}
                </td>
                <td className={`px-6 py-4 whitespace-nowrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  {customer.assignedAdminName || 'Unassigned'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {customer.isContactedToday ? (
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      Contacted
                    </span>
                  ) : (
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                      Not Contacted
                    </span>
                  )}
                  <div className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Count: {customer.contactCount}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                  <button
                    onClick={() => handleWhatsAppContact(customer)}
                    disabled={customer.isContactedToday}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg transition-colors ${
                      customer.isContactedToday
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-green-500 text-white hover:bg-green-600'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </button>
                  <button
                    onClick={() => onSelectCustomer(customer)}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
