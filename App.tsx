import React, { useState, useEffect } from 'react';
import { AuthState, User, Role } from './types';
import { Login } from './components/Login';
import { AdminPanel } from './components/AdminPanel';
import { ClientPortal } from './components/ClientPortal';
import { db } from './services/store';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
  });
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Check initial connection/state
    const init = async () => {
        try {
            await db.getUsers(); // Just a ping to verify API is up
        } finally {
            setIsInitializing(false);
        }
    };
    init();
  }, []);

  const handleLogin = (user: User) => {
    setAuth({
      user,
      isAuthenticated: true,
    });
  };

  const handleLogout = () => {
    setAuth({
      user: null,
      isAuthenticated: false,
    });
  };

  if (isInitializing) {
    return (
        <div className="min-h-screen bg-dark-900 flex items-center justify-center text-titan-500 font-mono text-sm uppercase tracking-widest">
            <div className="flex flex-col items-center gap-4">
                <div className="animate-spin w-8 h-8 border-4 border-titan-500 border-t-transparent rounded-full"></div>
                MVS Performance Cloud...
            </div>
        </div>
    );
  }

  if (!auth.isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  if (auth.user?.role === Role.ADMIN) {
    return <AdminPanel onLogout={handleLogout} />;
  }

  if (auth.user?.role === Role.USER) {
    return <ClientPortal user={auth.user} onLogout={handleLogout} />;
  }

  return <div className="p-10 text-white">Errore: Ruolo non riconosciuto.</div>;
};

export default App;