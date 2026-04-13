import { useState } from 'react';
import { useAdmin } from '../../contexts/AdminContext';
import AdminLayout from './AdminLayout';
import AdminDashboard from './dashboard/AdminDashboard';
import BossDashboard from './BossDashboard';
import ITTechDashboard from './ITTechDashboard';
import BioSettings from './BioSettings';
import LeaveManagement from './LeaveManagement';
import PSVCalendarComponent from './dashboard/PSVCalendarComponent';

export default function AdminPanel() {
  const { admin } = useAdmin();
  const [currentPage, setCurrentPage] = useState('dashboard');

  if (!admin) return null;

  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return <AdminDashboard />;
      case 'analytics':
        return <BossDashboard />;
      case 'logs':
        return <BossDashboard />;
      case 'admins':
        return <ITTechDashboard />;
      case 'bio':
        return <BioSettings />;
      case 'leaves':
        return <LeaveManagement />;
      case 'psv-calendar':
        return <PSVCalendarComponent />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <AdminLayout currentPage={currentPage} onPageChange={setCurrentPage}>
      {renderContent()}
    </AdminLayout>
  );
}
