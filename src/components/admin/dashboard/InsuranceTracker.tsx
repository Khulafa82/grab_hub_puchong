import { useState, useEffect } from 'react';
import { Shield, MessageCircle, PieChart } from 'lucide-react';

interface InsuranceCustomer {
  id: string;
  full_name: string;
  mobile_number: string;
  insurance_name: string;
  insurance_status: string;
  insurance_expiry_date: string;
}

interface InsuranceTrackerProps {
  token: string;
  isDark: boolean;
}

export default function InsuranceTracker({ token, isDark }: InsuranceTrackerProps) {
  const [customers, setCustomers] = useState<InsuranceCustomer[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const apiUrl = import.meta.env.VITE_SUPABASE_URL;

  useEffect(() => {
    loadInsuranceCustomers();
  }, []);

  const loadInsuranceCustomers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${apiUrl}/functions/v1/admin-customers/insurance-list`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      setCustomers(data.customers || []);
    } catch (error) {
      console.error('Failed to load insurance customers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWhatsAppContact = (customer: InsuranceCustomer) => {
    const message = encodeURIComponent(`Hello ${customer.full_name}, this is regarding your ${customer.insurance_name} insurance.`);
    const whatsappUrl = `https://wa.me/${customer.mobile_number}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  const getInsuranceStats = () => {
    const brands: { [key: string]: number } = {};
    customers.forEach(customer => {
      const brand = customer.insurance_name;
      brands[brand] = (brands[brand] || 0) + 1;
    });

    const sorted = Object.entries(brands).sort((a, b) => b[1] - a[1]);
    return {
      most: sorted[0] || ['N/A', 0],
      least: sorted[sorted.length - 1] || ['N/A', 0],
      brands,
    };
  };

  const stats = getInsuranceStats();

  if (isLoading) {
    return (
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6 text-center`}>
        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Loading insurance data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-8 h-8 text-blue-500" />
          <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
            Insurance Tracker
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-blue-50'}`}>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Total Insured</p>
            <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
              {customers.length}
            </p>
          </div>
          <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-green-50'}`}>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Most Popular</p>
            <p className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
              {stats.most[0]}
            </p>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              {stats.most[1]} customer{stats.most[1] !== 1 ? 's' : ''}
            </p>
          </div>
          <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-yellow-50'}`}>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Least Popular</p>
            <p className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
              {stats.least[0]}
            </p>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              {stats.least[1]} customer{stats.least[1] !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className={`border-t ${isDark ? 'border-gray-700' : 'border-gray-200'} pt-4`}>
          <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-800'}`}>
            Insurance Brands Distribution
          </h3>
          <div className="space-y-2">
            {Object.entries(stats.brands)
              .sort((a, b) => b[1] - a[1])
              .map(([brand, count]) => (
                <div key={brand} className="flex items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {brand}
                      </span>
                      <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        {count} ({Math.round((count / customers.length) * 100)}%)
                      </span>
                    </div>
                    <div className={`w-full h-2 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                      <div
                        className="h-2 bg-blue-500 rounded-full"
                        style={{ width: `${(count / customers.length) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className={isDark ? 'bg-gray-700' : 'bg-gray-50'}>
              <tr>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Customer Name
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Insurance Brand
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Status
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Expiry Date
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-gray-700' : 'divide-gray-200'}`}>
              {customers.map(customer => {
                const expiryDate = new Date(customer.insurance_expiry_date);
                const today = new Date();
                const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

                return (
                  <tr key={customer.id} className={isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                    <td className={`px-6 py-4 whitespace-nowrap ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {customer.full_name}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {customer.insurance_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        customer.insurance_status === 'valid'
                          ? 'bg-green-100 text-green-800'
                          : customer.insurance_status === 'expired'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {customer.insurance_status}
                      </span>
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {expiryDate.toLocaleDateString()}
                      {daysUntilExpiry < 30 && daysUntilExpiry > 0 && (
                        <span className="ml-2 text-xs text-red-500">({daysUntilExpiry} days left)</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleWhatsAppContact(customer)}
                        className="inline-flex items-center gap-2 px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Contact
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
