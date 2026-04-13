import { ReactNode, useState } from 'react';
import { useAdmin } from '../../contexts/AdminContext';
import { LogOut, User, Menu, X, Calendar, Settings, Users, BarChart3, FileText } from 'lucide-react';

interface AdminLayoutProps {
  children: ReactNode;
  currentPage: string;
  onPageChange: (page: string) => void;
}

export default function AdminLayout({ children, currentPage, onPageChange }: AdminLayoutProps) {
  const { admin, bio, logout } = useAdmin();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  if (!admin) return null;

  const theme = bio?.theme || 'light';
  const isDark = theme === 'dark';

  const getMenuItems = () => {
    const items = [
      { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
      { id: 'bio', label: 'Profile Settings', icon: User },
      { id: 'leaves', label: 'Leave Management', icon: Calendar },
    ];

    if (admin.role === 'boss') {
      items.splice(1, 0,
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
        { id: 'logs', label: 'Activity Logs', icon: FileText },
        { id: 'admins', label: 'Admin Management', icon: Users },
        { id: 'psv-calendar', label: 'PSV Calendar', icon: Calendar }
      );
    }

    if (admin.role === 'it_tech') {
      items.splice(1, 0,
        { id: 'admins', label: 'Admin Management', icon: Users },
        { id: 'psv-calendar', label: 'PSV Calendar', icon: Calendar }
      );
    }

    return items;
  };

  const menuItems = getMenuItems();

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <nav className={`${isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b px-4 py-3`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`p-2 rounded-lg ${isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
            >
              {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <h1 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-800'}`}>
              Grab Hub Puchong - {admin.role === 'boss' ? 'Boss' : admin.role === 'it_tech' ? 'IT Tech' : 'Admin'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-800'}`}>
                {bio?.displayName || admin.username}
              </p>
              <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                {admin.role}
              </p>
            </div>
            {bio?.profilePictureUrl && (
              <img
                src={bio.profilePictureUrl}
                alt="Profile"
                className="w-10 h-10 rounded-full object-cover"
              />
            )}
            <button
              onClick={logout}
              className="p-2 rounded-lg hover:bg-red-100 text-red-600"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="flex">
        {isSidebarOpen && (
          <aside className={`w-64 min-h-screen ${isDark ? 'bg-gray-800' : 'bg-white'} border-r ${isDark ? 'border-gray-700' : 'border-gray-200'} p-4`}>
            <nav className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onPageChange(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? isDark
                          ? 'bg-blue-600 text-white'
                          : 'bg-blue-500 text-white'
                        : isDark
                        ? 'hover:bg-gray-700 text-gray-300'
                        : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        )}

        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
