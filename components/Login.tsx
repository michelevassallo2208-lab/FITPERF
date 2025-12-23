import React, { useState, useEffect } from 'react';
import { User, Role } from '../types';
import { db } from '../services/store';
import { Lock, User as UserIcon, ShieldPlus, X, Check, Hexagon } from 'lucide-react';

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
      const hasAdmin = await db.hasAdmin();
      setIsFirstRun(!hasAdmin);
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
        setError('Credenziali non valide. Riprova.');
      }
    } catch (err) {
      setError('Errore di connessione al database.');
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
      setError('Impossibile inizializzare il sistema.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-900 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-titan-600 rounded-full blur-[150px]"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-900 rounded-full blur-[150px]"></div>
      </div>

      <div className="z-10 w-full max-w-4xl bg-dark-800/60 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-white/10 relative">
        <div className="w-full md:w-1/2 p-12 flex flex-col justify-center items-center bg-gradient-to-br from-titan-950 to-dark-900 text-white border-b md:border-b-0 md:border-r border-white/5">
           <div className="mb-8 relative">
             <div className="absolute inset-0 bg-titan-500 blur-xl opacity-20 rounded-full"></div>
             <Hexagon size={80} strokeWidth={1.5} className="text-titan-500 relative z-10 fill-white/5" />
             <div className="absolute inset-0 flex items-center justify-center z-20">
                 <span className="font-black text-2xl text-white">MVS</span>
             </div>
           </div>
           <h1 className="text-5xl font-black mb-2 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400">MVS</h1>
           <p className="text-titan-500 font-bold tracking-[0.3em] text-sm uppercase mb-8">Performance System</p>
           <div className="w-12 h-1 bg-titan-600 rounded-full mb-8"></div>
           <p className="text-zinc-500 text-center text-xs uppercase tracking-widest max-w-xs leading-relaxed">
             Piattaforma professionale per la gestione dell'allenamento di alto livello.
           </p>
        </div>

        <div className="w-full md:w-1/2 p-10 flex flex-col justify-center relative bg-dark-900/40">
          <h2 className="text-xl font-bold text-white mb-8 flex items-center gap-2">
            <div className="w-2 h-2 bg-titan-500 rounded-full"></div> 
            Accesso Area Riservata
          </h2>
          
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-2 tracking-wider">ID Utente</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors group-focus-within:text-titan-500">
                  <UserIcon size={18} className="text-zinc-600" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 bg-dark-900/50 border border-zinc-700/50 rounded-lg focus:ring-1 focus:ring-titan-500 focus:border-titan-500 text-white placeholder-zinc-700 transition-all text-sm font-medium"
                  placeholder="Inserisci il tuo ID"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-zinc-500 mb-2 tracking-wider">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition-colors group-focus-within:text-titan-500">
                  <Lock size={18} className="text-zinc-600" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 bg-dark-900/50 border border-zinc-700/50 rounded-lg focus:ring-1 focus:ring-titan-500 focus:border-titan-500 text-white placeholder-zinc-700 transition-all text-sm font-medium"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-900/20 border border-red-500/20 rounded-lg text-red-400 text-xs font-medium flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-4 bg-titan-600 hover:bg-titan-500 text-white font-bold text-sm uppercase tracking-wider rounded-lg shadow-lg shadow-titan-900/20 transition-all transform active:scale-[0.98] mt-4 disabled:opacity-50"
            >
              {loading ? 'Caricamento...' : 'Entra nel sistema'}
            </button>
          </form>

          {isFirstRun && !loading && (
            <div className="mt-8 pt-6 border-t border-white/5">
              <button 
                onClick={() => setShowRegisterModal(true)}
                className="w-full py-2 px-4 border border-titan-500/20 bg-titan-500/5 hover:bg-titan-500/10 text-titan-400 text-xs font-bold uppercase tracking-wide rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <ShieldPlus size={14} />
                Inizializza Sistema MVS
              </button>
            </div>
          )}

          <div className="mt-12 text-center">
            <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-bold">
              Developed by <span className="text-titan-500">MVS</span>
            </p>
          </div>
        </div>
      </div>

      {showRegisterModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-dark-800 w-full max-w-md rounded-2xl border border-titan-500/30 p-8 shadow-[0_0_50px_rgba(13,148,136,0.15)] relative">
            <button onClick={() => setShowRegisterModal(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"><X size={24} /></button>
            <div className="text-center mb-8">
               <div className="w-16 h-16 bg-titan-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-titan-500/20"><ShieldPlus size={32} className="text-titan-500" /></div>
               <h3 className="text-2xl font-black text-white uppercase tracking-tight">MVS ADMIN SETUP</h3>
               <p className="text-gray-400 text-sm mt-2">Creazione profilo Master Trainer.</p>
            </div>
            <form onSubmit={handleRegisterAdmin} className="space-y-4">
              <input type="text" value={regName} onChange={(e) => setRegName(e.target.value)} className="w-full bg-dark-900 border border-gray-700 rounded-lg p-3 text-white outline-none" placeholder="Nome Palestra" required />
              <input type="text" value={regUser} onChange={(e) => setRegUser(e.target.value)} className="w-full bg-dark-900 border border-gray-700 rounded-lg p-3 text-white outline-none" placeholder="Username Admin" required />
              <input type="password" value={regPass} onChange={(e) => setRegPass(e.target.value)} className="w-full bg-dark-900 border border-gray-700 rounded-lg p-3 text-white outline-none" placeholder="Password" required />
              <button type="submit" className="w-full py-3 bg-titan-600 hover:bg-titan-500 text-white font-bold rounded-lg uppercase tracking-wider text-sm mt-4">Attiva Sistema</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};