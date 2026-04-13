import { useState, useEffect } from 'react';
import { useAdmin } from '../../contexts/AdminContext';
import { BarChart3, TrendingUp, Users, Activity } from 'lucide-react';

interface Analytics {
  totalRegistrations: number;
  statusBreakdown: {
    pending: number;
    completed: number;
    acquired_in_bolt: number;
    duplicate: number;
    error: number;
  };
  adminPerformance: Array<{
    adminId: string;
    username: string;
    total: number;
    completed: number;
  }>;
}

export default function BossDashboard() {
  const { bio, token } = useAdmin();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const [isLoading, setIsLoading] = useState(false);

  const isDark = bio?.theme === 'dark';
  const apiUrl = import.meta.env.VITE_SUPABASE_URL;

  useEffect(() => {
    loadAnalytics();
    loadLogs();
  }, [period]);

  const loadAnalytics = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${apiUrl}/functions/v1/admin-management/analytics?period=${period}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      setAnalytics(data.analytics);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadLogs = async () => {
    try {
      const response = await fetch(`${apiUrl}/functions/v1/admin-management/logs`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      setLogs(data.logs || []);
    } catch (error) {
      console.error('Failed to load logs:', error);
    }
  };

  if (isLoading || !analytics) {
    return (
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6 text-center`}>
        <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Loading analytics...</p>
      </div>
    );
  }

  const statusColors: any = {
    pending: 'bg-yellow-500',
    completed: 'bg-green-500',
    acquired_in_bolt: 'bg-blue-500',
    duplicate: 'bg-orange-500',
    error: 'bg-red-500',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-blue-500" />
          <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
            Analytics Dashboard
          </h2>
        </div>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as any)}
          className={`px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
        >
          <option value="day">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
          <option value="year">This Year</option>
        </select>
      </div>

      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
        <div className="flex items-center gap-3 mb-6">
          <TrendingUp className="w-6 h-6 text-green-500" />
          <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>
            Registration Overview
          </h3>
        </div>

        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              Total Registrations
            </span>
            <span className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
              {analytics.totalRegistrations}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {Object.entries(analytics.statusBreakdown).map(([status, count]) => {
            const percentage = analytics.totalRegistrations > 0
              ? (count / analytics.totalRegistrations) * 100
              : 0;

            return (
              <div key={status}>
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-sm capitalize ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    {status.replace('_', ' ')}
                  </span>
                  <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {count} ({percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className={`w-full h-3 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                  <div
                    className={`h-3 rounded-full ${statusColors[status]}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
        <div className="flex items-center gap-3 mb-6">
          <Users className="w-6 h-6 text-blue-500" />
          <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>
            Admin Performance
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className={isDark ? 'bg-gray-700' : 'bg-gray-50'}>
              <tr>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Admin
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Total Customers
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Completed
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Success Rate
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-gray-700' : 'divide-gray-200'}`}>
              {analytics.adminPerformance.map((admin) => {
                const successRate = admin.total > 0 ? (admin.completed / admin.total) * 100 : 0;

                return (
                  <tr key={admin.adminId} className={isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                    <td className={`px-6 py-4 whitespace-nowrap font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      {admin.username}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {admin.total}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      {admin.completed}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className={`flex-1 h-2 rounded-full ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                          <div
                            className="h-2 bg-green-500 rounded-full"
                            style={{ width: `${successRate}%` }}
                          />
                        </div>
                        <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          {successRate.toFixed(1)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
        <div className="flex items-center gap-3 mb-6">
          <Activity className="w-6 h-6 text-purple-500" />
          <h3 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>
            Recent Activity Logs
          </h3>
        </div>

        <div className="space-y-2 max-h-96 overflow-y-auto">
          {logs.map((log: any) => (
            <div
              key={log.id}
              className={`p-3 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-800'}`}>
                    {log.admins?.username} - {log.action}
                  </p>
                  <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {new Date(log.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
