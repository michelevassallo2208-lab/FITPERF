import React, { useState, useEffect } from 'react';
import { User, Role } from '../types';
import { db } from '../services/store';
import { Lock, User as UserIcon, ShieldPlus, X, Hexagon } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const [isFirstRun, setIsFirstRun] = useState(false);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  
  const [regName, setRegName] = useState('');
  const [regUser, setRegUser] = useState('');
  const [regPass, setRegPass] = useState('');

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const hasAdmin = await db.hasAdmin();
        setIsFirstRun(!hasAdmin);
      } catch (err) {
        console.error("Admin check failed", err);
        setError("Errore di connessione al database MVS Cloud.");
      }
    };
    checkAdmin();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const users = await db.getUsers();
      const user = users.find(u => u.username === username && u.password === password);

      if (user) {
        onLogin(user);
      } else {
        setError('ID o Password errati.');
      }
    } catch (err) {
      setError('Errore di comunicazione col database.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regUser || !regPass) return;
    setLoading(true);

    const newAdmin: User = {
      id: `admin-${Date.now()}`,
      fullName: regName,
      username: regUser,
      password: regPass,
      role: Role.ADMIN
    };

    try {
      await db.saveUser(newAdmin);
      onLogin(newAdmin);
    } catch (err) {
      setError('Errore inizializzazione admin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-900 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-titan-600 rounded-full blur-[150px]"></div>
      </div>

      <div className="z-10 w-full max-w-4xl bg-dark-800/60 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-white/10 mx-4">
        <div className="w-full md:w-1/2 p-12 flex flex-col justify-center items-center bg-gradient-to-br from-titan-950 to-dark-900 text-white border-b md:border-b-0 md:border-r border-white/5">
           <Hexagon size={60} className="text-titan-500 fill-white/5 mb-6" />
           <h1 className="text-5xl font-black mb-2 tracking-tighter">MVS</h1>
           <p className="text-titan-500 font-bold tracking-[0.3em] text-sm uppercase mb-8">Performance System</p>
        </div>

        <div className="w-full md:w-1/2 p-10 flex flex-col justify-center bg-dark-900/40">
          <h2 className="text-xl font-bold text-white mb-8">Accesso Riservato</h2>
          
          <form onSubmit={handleLogin} className="space-y-5">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-3 bg-dark-900/50 border border-zinc-700/50 rounded-lg text-white"
              placeholder="Username"
              required
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 bg-dark-900/50 border border-zinc-700/50 rounded-lg text-white"
              placeholder="Password"
              required
            />

            {error && (
              <div className="p-3 bg-red-900/20 border border-red-500/20 rounded-lg text-red-400 text-xs">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-titan-600 hover:bg-titan-500 text-white font-bold rounded-lg uppercase tracking-wider disabled:opacity-50"
            >
              {loading ? 'Entrando...' : 'Entra nel sistema'}
            </button>
          </form>

          {isFirstRun && (
            <button onClick={() => setShowRegisterModal(true)} className="mt-8 text-titan-500 text-xs font-bold uppercase tracking-widest hover:underline">
              Configura Admin Iniziale
            </button>
          )}
        </div>
      </div>

      {showRegisterModal && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
          <div className="bg-dark-800 w-full max-w-md rounded-2xl border border-titan-500/30 p-8 shadow-2xl relative">
            <button onClick={() => setShowRegisterModal(false)} className="absolute top-4 right-4 text-gray-500"><X size={24} /></button>
            <h3 className="text-2xl font-black text-white text-center mb-6 uppercase">MVS ADMIN SETUP</h3>
            <form onSubmit={handleRegisterAdmin} className="space-y-4">
              <input type="text" placeholder="Nome Palestra" className="w-full bg-dark-900 p-3 rounded-lg text-white" value={regName} onChange={e => setRegName(e.target.value)} required />
              <input type="text" placeholder="Username Admin" className="w-full bg-dark-900 p-3 rounded-lg text-white" value={regUser} onChange={e => setRegUser(e.target.value)} required />
              <input type="password" placeholder="Password" className="w-full bg-dark-900 p-3 rounded-lg text-white" value={regPass} onChange={e => setRegPass(e.target.value)} required />
              <button type="submit" className="w-full py-3 bg-titan-600 text-white font-bold rounded-lg uppercase tracking-wider">Inizializza</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};