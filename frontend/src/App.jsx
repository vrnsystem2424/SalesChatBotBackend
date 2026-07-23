import { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    localStorage.getItem('crm_auth') === 'true'
  );

  const handleLogout = () => {
    localStorage.removeItem('crm_auth');
    setIsLoggedIn(false);
  };

  return (
    <ThemeProvider>
      {!isLoggedIn
        ? <LoginPage onLogin={() => setIsLoggedIn(true)} />
        : <Dashboard onLogout={handleLogout} />
      }
    </ThemeProvider>
  );
}