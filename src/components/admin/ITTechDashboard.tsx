import { useState, useEffect } from 'react';
import { useAdmin } from '../../contexts/AdminContext';
import { Users, Plus, CreditCard as Edit, Trash2 } from 'lucide-react';
import { Admin } from '../../types';

export default function ITTechDashboard() {
  const { bio, token } = useAdmin();
  const [admins, setAdmins] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<any>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'boss' | 'it_tech' | 'admin'>('admin');
  const [locationIncharge, setLocationIncharge] = useState<string[]>([]);
  const [serviceIncharge, setServiceIncharge] = useState<string[]>([]);
  const [accountStatusIncharge, setAccountStatusIncharge] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDark = bio?.theme === 'dark';
  const apiUrl = import.meta.env.VITE_SUPABASE_URL;

  useEffect(() => {
    loadAdmins();
  }, []);

  const loadAdmins = async () => {
    try {
      const response = await fetch(`${apiUrl}/functions/v1/admin-management/admins`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      setAdmins(data.admins || []);
    } catch (error) {
      console.error('Failed to load admins:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingAdmin) {
        const updates: any = {
          role,
          location_incharge: locationIncharge,
          service_incharge: serviceIncharge,
          account_status_incharge: accountStatusIncharge,
        };

        if (password) {
          updates.password_hash = password;
        }

        const response = await fetch(`${apiUrl}/functions/v1/admin-management/admins/update`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            adminId: editingAdmin.id,
            updates,
          }),
        });

        if (!response.ok) throw new Error('Failed to update admin');
        alert('Admin updated successfully!');
      } else {
        const response = await fetch(`${apiUrl}/functions/v1/admin-management/admins/create`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username,
            password,
            role,
            locationIncharge,
            serviceIncharge,
            accountStatusIncharge,
          }),
        });

        if (!response.ok) throw new Error('Failed to create admin');
        alert('Admin created successfully!');
      }

      setShowForm(false);
      setEditingAdmin(null);
      resetForm();
      loadAdmins();
    } catch (error: any) {
      alert(error.message || 'Failed to save admin');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (admin: any) => {
    setEditingAdmin(admin);
    setUsername(admin.username);
    setRole(admin.role);
    setLocationIncharge(admin.location_incharge || []);
    setServiceIncharge(admin.service_incharge || []);
    setAccountStatusIncharge(admin.account_status_incharge || []);
    setPassword('');
    setShowForm(true);
  };

  const resetForm = () => {
    setUsername('');
    setPassword('');
    setRole('admin');
    setLocationIncharge([]);
    setServiceIncharge([]);
    setAccountStatusIncharge([]);
  };

  const handleDelete = async (admin: any) => {
    if (!confirm(`Are you sure you want to delete admin "${admin.username}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/functions/v1/admin-management/admins/delete`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ adminId: admin.id }),
      });

      if (!response.ok) throw new Error('Failed to delete admin');

      alert('Admin deleted successfully!');
      loadAdmins();
    } catch (error: any) {
      alert(error.message || 'Failed to delete admin');
    }
  };

  const toggleArrayValue = (array: string[], value: string, setter: (arr: string[]) => void) => {
    if (array.includes(value)) {
      setter(array.filter(v => v !== value));
    } else {
      setter([...array, value]);
    }
  };

  return (
    <div className="space-y-6">
      <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow p-6`}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-500" />
            <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
              Admin Management
            </h2>
          </div>
          <button
            onClick={() => {
              setEditingAdmin(null);
              resetForm();
              setShowForm(!showForm);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Create Admin
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className={`mb-6 p-6 rounded-lg border ${isDark ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-gray-50'} space-y-4`}>
            <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>
              {editingAdmin ? 'Edit Admin' : 'Create New Admin'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required={!editingAdmin}
                  disabled={!!editingAdmin}
                  className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Password {editingAdmin && '(leave empty to keep current)'}
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={!editingAdmin}
                  className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as any)}
                  className={`w-full px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-600 border-gray-500 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                >
                  <option value="admin">Admin</option>
                  <option value="it_tech">IT Tech</option>
                  <option value="boss">Boss</option>
                </select>
              </div>
            </div>

            {role === 'admin' && (
              <>
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Location In-charge
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['Klang Valley', 'Outside Klang Valley', 'Sabah & Sarawak'].map(loc => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => toggleArrayValue(locationIncharge, loc, setLocationIncharge)}
                        className={`px-3 py-1 rounded-lg text-sm ${
                          locationIncharge.includes(loc)
                            ? 'bg-blue-500 text-white'
                            : isDark
                            ? 'bg-gray-600 text-gray-300'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Service In-charge
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['GrabCar', 'GrabFood'].map(service => (
                      <button
                        key={service}
                        type="button"
                        onClick={() => toggleArrayValue(serviceIncharge, service, setServiceIncharge)}
                        className={`px-3 py-1 rounded-lg text-sm ${
                          serviceIncharge.includes(service)
                            ? 'bg-blue-500 text-white'
                            : isDark
                            ? 'bg-gray-600 text-gray-300'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {service}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Account Status In-charge
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['new', 'reactivation'].map(status => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => toggleArrayValue(accountStatusIncharge, status, setAccountStatusIncharge)}
                        className={`px-3 py-1 rounded-lg text-sm ${
                          accountStatusIncharge.includes(status)
                            ? 'bg-blue-500 text-white'
                            : isDark
                            ? 'bg-gray-600 text-gray-300'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingAdmin(null);
                  resetForm();
                }}
                className={`px-4 py-2 rounded-lg ${isDark ? 'bg-gray-600 text-gray-300 hover:bg-gray-500' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                {isSubmitting ? 'Saving...' : editingAdmin ? 'Update Admin' : 'Create Admin'}
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className={isDark ? 'bg-gray-700' : 'bg-gray-50'}>
              <tr>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Username
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Role
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Location
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Service
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Status
                </th>
                <th className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${isDark ? 'text-gray-300' : 'text-gray-500'}`}>
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-gray-700' : 'divide-gray-200'}`}>
              {admins.map((admin) => (
                <tr key={admin.id} className={isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'}>
                  <td className={`px-6 py-4 whitespace-nowrap font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {admin.username}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      admin.role === 'boss'
                        ? 'bg-purple-100 text-purple-800'
                        : admin.role === 'it_tech'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {admin.role}
                    </span>
                  </td>
                  <td className={`px-6 py-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    <div className="flex flex-wrap gap-1">
                      {admin.location_incharge?.map((loc: string) => (
                        <span key={loc} className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded">
                          {loc}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className={`px-6 py-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    <div className="flex flex-wrap gap-1">
                      {admin.service_incharge?.map((svc: string) => (
                        <span key={svc} className="px-2 py-1 text-xs bg-gray-200 text-gray-700 rounded">
                          {svc}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                      admin.is_active
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {admin.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                    <button
                      onClick={() => handleEdit(admin)}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(admin)}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
