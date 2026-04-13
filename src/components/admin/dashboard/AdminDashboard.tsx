import { useState, useEffect } from 'react';
import { useAdmin } from '../../../contexts/AdminContext';
import { Customer } from '../../../types';
import { Search, Filter, Users, CheckCircle, Clock, Calendar } from 'lucide-react';
import CustomerList from './CustomerList';
import CustomerModal from './CustomerModal';
import PSVCalendar from './PSVCalendar';
import InsuranceTracker from './InsuranceTracker';
import ManualKeyIn from './ManualKeyIn';

export default function AdminDashboard() {
  const { token, bio } = useAdmin();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [filterType, setFilterType] = useState<'my' | 'all'>('my');
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [currentView, setCurrentView] = useState<'customers' | 'psv' | 'insurance' | 'manual'>('customers');
  const [stats, setStats] = useState({ total: 0, myCustomers: 0, contactList: 0, completed: 0, pending: 0 });
  const [isLoading, setIsLoading] = useState(false);

  const isDark = bio?.theme === 'dark';
  const apiUrl = import.meta.env.VITE_SUPABASE_URL;

  useEffect(() => {
    loadCustomers();
    loadStats();
  }, [filterType, searchQuery, startDate, endDate]);

  const loadCustomers = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        filter: filterType,
        search: searchQuery,
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
      });

      const response = await fetch(`${apiUrl}/functions/v1/admin-customers/list?${params}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      setCustomers(data.customers || []);
    } catch (error) {
      console.error('Failed to load customers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await fetch(`${apiUrl}/functions/v1/admin-customers/stats`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      setStats(data.stats);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const handleContactCustomer = async (customerId: string, notes: string) => {
    try {
      await fetch(`${apiUrl}/functions/v1/admin-customers/contact`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ customerId, notes }),
      });

      loadCustomers();
      loadStats();
    } catch (error) {
      console.error('Failed to contact customer:', error);
    }
  };

  const handleUpdateCustomer = async (customerId: string, updates: any) => {
    try {
      await fetch(`${apiUrl}/functions/v1/admin-customers/update`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ customerId, updates }),
      });

      loadCustomers();
      setSelectedCustomer(null);
    } catch (error) {
      console.error('Failed to update customer:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>All Customers</p>
              <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{stats.total}</p>
            </div>
            <Users className="w-12 h-12 text-blue-500" />
          </div>
        </div>

        <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>My Customers</p>
              <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{stats.myCustomers}</p>
            </div>
            <Users className="w-12 h-12 text-yellow-500" />
          </div>
        </div>

        <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Contact List</p>
              <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{stats.contactList}</p>
            </div>
            <Clock className="w-12 h-12 text-orange-500" />
          </div>
        </div>

        <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Completed</p>
              <p className={`text-3xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>{stats.completed}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-500" />
          </div>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setCurrentView('customers')}
          className={`px-6 py-3 rounded-lg font-medium transition-all ${
            currentView === 'customers'
              ? 'bg-blue-500 text-white shadow-lg'
              : isDark
              ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Customer List
        </button>
        <button
          onClick={() => setCurrentView('psv')}
          className={`px-6 py-3 rounded-lg font-medium transition-all ${
            currentView === 'psv'
              ? 'bg-blue-500 text-white shadow-lg'
              : isDark
              ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          PSV Calendar
        </button>
        <button
          onClick={() => setCurrentView('insurance')}
          className={`px-6 py-3 rounded-lg font-medium transition-all ${
            currentView === 'insurance'
              ? 'bg-blue-500 text-white shadow-lg'
              : isDark
              ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Insurance Tracker
        </button>
        <button
          onClick={() => setCurrentView('manual')}
          className={`px-6 py-3 rounded-lg font-medium transition-all ${
            currentView === 'manual'
              ? 'bg-blue-500 text-white shadow-lg'
              : isDark
              ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              : 'bg-white text-gray-700 hover:bg-gray-100'
          }`}
        >
          Manual Key-In
        </button>
      </div>

      {currentView === 'customers' && (
        <>
          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setFilterType('my')}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium border-2 transition-all ${
                    filterType === 'my'
                      ? 'bg-blue-500 text-white border-blue-600'
                      : isDark
                      ? 'bg-gray-700 text-gray-300 border-gray-600 hover:border-blue-500'
                      : 'bg-gray-50 text-gray-700 border-gray-300 hover:border-blue-500'
                  }`}
                >
                  My Customers
                </button>
                <button
                  onClick={() => setFilterType('all')}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium border-2 transition-all ${
                    filterType === 'all'
                      ? 'bg-blue-500 text-white border-blue-600'
                      : isDark
                      ? 'bg-gray-700 text-gray-300 border-gray-600 hover:border-blue-500'
                      : 'bg-gray-50 text-gray-700 border-gray-300 hover:border-blue-500'
                  }`}
                >
                  All Customers
                </button>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search customers..."
                  className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
                    isDark
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-800'
                  }`}
                />
              </div>

              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={`px-4 py-2 rounded-lg border ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-800'
                }`}
                placeholder="Start Date"
              />

              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={`px-4 py-2 rounded-lg border ${
                  isDark
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-800'
                }`}
                placeholder="End Date"
              />
            </div>
          </div>

          <CustomerList
            customers={customers}
            onSelectCustomer={setSelectedCustomer}
            onContact={handleContactCustomer}
            isLoading={isLoading}
            isDark={isDark}
          />
        </>
      )}

      {currentView === 'psv' && <PSVCalendar token={token!} isDark={isDark} />}
      {currentView === 'insurance' && <InsuranceTracker token={token!} isDark={isDark} />}
      {currentView === 'manual' && <ManualKeyIn token={token!} isDark={isDark} onSuccess={loadCustomers} />}

      {selectedCustomer && (
        <CustomerModal
          customer={selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
          onUpdate={handleUpdateCustomer}
          isDark={isDark}
        />
      )}
    </div>
  );
}
