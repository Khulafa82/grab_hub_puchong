import { useState } from 'react';
import { AdminProvider, useAdmin } from './contexts/AdminContext';
import HomePage from './components/home/HomePage';
import CustomerRegistration from './components/customer/CustomerRegistration';
import AdminLogin from './components/admin/AdminLogin';
import AdminPanel from './components/admin/AdminPanel';

function AppContent() {
  const { admin, isLoading } = useAdmin();
  const [view, setView] = useState<'home' | 'customer' | 'admin'>('home');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-300 font-medium">Loading Grab Hub Puchong...</p>
        </div>
      </div>
    );
  }

  if (view === 'home') {
    return (
      <HomePage
        onNavigateToRegister={() => setView('customer')}
        onNavigateToAdmin={() => setView('admin')}
      />
    );
  }

  if (view === 'customer') {
    return <CustomerRegistration onBackToHome={() => setView('home')} />;
  }

  if (view === 'admin') {
    if (!admin) {
      return <AdminLogin onBackToHome={() => setView('home')} />;
    }
    return <AdminPanel />;
  }

  return null;
}

function App() {
  return (
    <AdminProvider>
      <AppContent />
    </AdminProvider>
  );
}

export default App;
