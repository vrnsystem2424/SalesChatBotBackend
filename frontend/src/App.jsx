import { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import WhatsAppCRM from './pages/WhatsAppCRM';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem('crm_auth') === 'true'
  );
  
  // Screen Switch karne ke liye State
  const [currentView, setCurrentView] = useState('dashboard');

  const handleLogout = () => {
    localStorage.removeItem('crm_auth');
    setIsLoggedIn(false);
    setCurrentView('dashboard');
  };

  return (
    <ThemeProvider>
      {!isLoggedIn ? (
        <LoginPage onLogin={() => setIsLoggedIn(true)} />
      ) : currentView === 'whatsapp' ? (
        <WhatsAppCRM 
          onBack={() => setCurrentView('dashboard')} 
          onLogout={handleLogout} 
        />
      ) : (
        <Dashboard 
          onNavigate={(view) => setCurrentView(view)} 
          onLogout={handleLogout} 
        />
      )}
    </ThemeProvider>
  );
}