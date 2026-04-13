import { useState, useEffect } from 'react';
import { Calendar, MessageCircle } from 'lucide-react';

interface PSVCustomer {
  id: string;
  full_name: string;
  mobile_number: string;
  psv_date: string;
  psv_location: string;
  psv_status: string;
}

interface PSVCalendarProps {
  token: string;
  isDark: boolean;
}

export default function PSVCalendar({ token, isDark }: PSVCalendarProps) {
  const [customers, setCustomers] = useState<PSVCustomer[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const apiUrl = import.meta.env.VITE_SUPABASE_URL;

  useEffect(() => {
    loadPSVCustomers();
  }, []);

  const loadPSVCustomers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${apiUrl}/functions/v1/admin-customers/psv-calendar`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      setCustomers(data.customers || []);
    } catch (error) {
      console.error('Failed to load PSV customers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const groupByDate = () => {
    const groups: { [key: string]: PSVCustomer[] } = {};
    customers.forEach(customer => {
      const date = customer.psv_date;
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(customer);
    });
    return groups;
  };

  const handleWhatsAppContact = (customer: PSVCustomer) => {
    const message = encodeURIComponent(`Hello ${customer.full_name}, this is a reminder about your PSV class on ${customer.psv_date} at ${customer.psv_location}.`);
    const whatsappUrl = `https://wa.me/${customer.mobile_number}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  const dateGroups = groupByDate();
  const sortedDates = Object.keys(dateGroups).sort();

  if (isLoading) {
    return (
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6 text-center`}>
        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Loading PSV calendar...</p>
      </div>
    );
  }

  return (
    <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
      <div className="flex items-center gap-3 mb-6">
        <Calendar className="w-8 h-8 text-blue-500" />
        <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
          PSV Class Calendar
        </h2>
      </div>

      {sortedDates.length === 0 ? (
        <p className={`text-center ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          No PSV classes scheduled
        </p>
      ) : (
        <div className="space-y-6">
          {sortedDates.map(date => {
            const dateCustomers = dateGroups[date];
            const dateObj = new Date(date);
            const formattedDate = dateObj.toLocaleDateString('en-MY', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            });

            return (
              <div key={date} className={`border ${isDark ? 'border-gray-700' : 'border-gray-200'} rounded-lg p-4`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>
                    {formattedDate}
                  </h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    isDark ? 'bg-blue-900 text-blue-200' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {dateCustomers.length} driver{dateCustomers.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="space-y-2">
                  {dateCustomers.map(customer => (
                    <div
                      key={customer.id}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        isDark ? 'bg-gray-700' : 'bg-gray-50'
                      }`}
                    >
                      <div>
                        <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-800'}`}>
                          {customer.full_name}
                        </p>
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          Location: {customer.psv_location} | Status: {customer.psv_status}
                        </p>
                      </div>
                      <button
                        onClick={() => handleWhatsAppContact(customer)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Contact
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
