import React, { useState, useEffect } from 'react';
import { User, WorkoutPlan, Role, WorkoutExercise, WorkoutDay, Exercise } from '../types';
import { db } from '../services/store';
import { Users, Dumbbell, Plus, Trash2, LogOut, CheckCircle, Edit2, UserCog, X, Search, History, Activity, Hexagon, Printer } from 'lucide-react';

interface AdminPanelProps {
  onLogout: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onLogout }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [activeTab, setActiveTab] = useState<'users' | 'plans'>('users');
  const [loading, setLoading] = useState(true);
  
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState<User | null>(null);
  const [showAddExerciseModal, setShowAddExerciseModal] = useState(false);
  const [showCreateExerciseModal, setShowCreateExerciseModal] = useState(false);
  const [printingPlan, setPrintingPlan] = useState<WorkoutPlan | null>(null);

  const [planName, setPlanName] = useState('');
  const [targetUserForPlan, setTargetUserForPlan] = useState<User | null>(null);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [days, setDays] = useState<WorkoutDay[]>([]);
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [exerciseSearch, setExerciseSearch] = useState('');

  const [newUser, setNewUser] = useState<Partial<User>>({ role: Role.USER });
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [newCustomEx, setNewCustomEx] = useState<Partial<Exercise>>({ tips: [''] });

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = async () => {
    setLoading(true);
    try {
      const [u, p, e] = await Promise.all([
        db.getUsers(),
        db.getPlans(),
        db.getAllExercises()
      ]);
      setUsers(u.filter(user => user.role === Role.USER));
      setPlans(p);
      setExercises(e);
    } catch (err) {
      console.error("Data refresh failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExerciseToPlan = (exerciseId: string) => {
    const stdExercise = exercises.find(e => e.id === exerciseId);
    if (!stdExercise || days.length === 0) return; 

    const newExercise: WorkoutExercise = {
      ...stdExercise,
      sets: 3,
      reps: '10',
      restSeconds: 60,
    };

    const newDays = [...days];
    newDays[activeDayIndex] = {
      ...newDays[activeDayIndex],
      exercises: [...newDays[activeDayIndex].exercises, newExercise]
    };

    setDays(newDays);
    setShowAddExerciseModal(false);
  };

  const handleCreateCustomExercise = async () => {
      if(!newCustomEx.name || !newCustomEx.muscleGroup) return;
      const ex: Exercise = {
          id: `custom-${Date.now()}`,
          name: newCustomEx.name,
          muscleGroup: newCustomEx.muscleGroup,
          videoUrl: '',
          description: newCustomEx.description || 'Esecuzione personalizzata',
          tips: newCustomEx.tips || [],
          isCustom: true
      };
      await db.saveCustomExercise(ex);
      setShowCreateExerciseModal(false);
      setNewCustomEx({ tips: [''] });
      await refreshData();
  };

  const handleUpdateExerciseDetail = (dayIndex: number, exIndex: number, field: keyof WorkoutExercise, value: any) => {
    const newDays = [...days];
    const targetExercises = [...newDays[dayIndex].exercises];
    targetExercises[exIndex] = { ...targetExercises[exIndex], [field]: value };
    newDays[dayIndex] = { ...newDays[dayIndex], exercises: targetExercises };
    setDays(newDays);
  };

  const handleRemoveExercise = (dayIndex: number, exIndex: number) => {
      const newDays = [...days];
      newDays[dayIndex] = {
          ...newDays[dayIndex],
          exercises: newDays[dayIndex].exercises.filter((_, i) => i !== exIndex)
      };
      setDays(newDays);
  };

  const addNewDay = () => {
      const newDay: WorkoutDay = { id: `day-${Date.now()}`, name: `Giorno ${days.length + 1}`, exercises: [] };
      setDays([...days, newDay]);
      setActiveDayIndex(days.length);
  };

  const removeDay = (index: number) => {
      if (days.length <= 1) return;
      const newDays = days.filter((_, i) => i !== index);
      setDays(newDays);
      setActiveDayIndex(Math.min(activeDayIndex, newDays.length - 1));
  };

  const openPlanModal = async (user: User | null = null, planToEdit: WorkoutPlan | null = null) => {
      setTargetUserForPlan(user);
      setExerciseSearch('');
      setEditingPlanId(null);

      if (user) {
          setPlanName(`Scheda: ${user.fullName}`);
          if (user.assignedPlanId) {
              const existing = await db.getPlanById(user.assignedPlanId);
              if (existing) {
                  setEditingPlanId(existing.id);
                  setPlanName(existing.name);
                  setDays(existing.days);
              } else {
                  setDays([{id: 'd1', name: 'Giorno 1', exercises: []}]);
              }
          } else {
              setDays([{id: 'd1', name: 'Giorno 1', exercises: []}]);
          }
      } else if (planToEdit) {
          setEditingPlanId(planToEdit.id);
          setPlanName(planToEdit.name);
          setDays(planToEdit.days);
      } else {
          setPlanName('');
          setDays([{id: 'd1', name: 'Giorno 1', exercises: []}]);
      }
      setActiveDayIndex(0);
      setShowPlanModal(true);
  };

  const handleSavePlan = async () => {
    if (!planName.trim()) return alert("Nome obbligatorio");
    if (days.reduce((a, d) => a + d.exercises.length, 0) === 0) return alert("Aggiungi esercizi");
    
    setLoading(true);
    const plan: WorkoutPlan = {
      id: editingPlanId || `plan-${Date.now()}`,
      name: planName,
      description: `Scheda con ${days.length} giorni`,
      days: days,
      createdAt: new Date().toISOString(),
    };
    
    try {
        await db.savePlan(plan);
        if (targetUserForPlan) {
            await db.updateUser({ ...targetUserForPlan, assignedPlanId: plan.id });
        }
        setShowPlanModal(false);
        await refreshData();
    } catch (e: any) {
        alert("Errore durante il salvataggio: " + e.message);
    } finally {
        setLoading(false);
    }
  };

  const handleSaveUser = async () => {
    if (!newUser.username || !newUser.fullName) return;
    try {
        await db.saveUser({
          id: `user-${Date.now()}`,
          username: newUser.username!,
          password: newUser.password!,
          fullName: newUser.fullName!,
          role: Role.USER,
          goals: newUser.goals
        });
        setShowUserModal(false);
        await refreshData();
    } catch (e: any) {
        alert("Errore creazione utente: " + e.message);
    }
  };

  const handleDeleteUser = async (id: string) => {
      if(confirm('Eliminare cliente?')) {
          await db.deleteUser(id);
          await refreshData();
      }
  };

  const filteredExercises = exercises.filter(ex => 
      ex.name.toLowerCase().includes(exerciseSearch.toLowerCase()) || 
      ex.muscleGroup.toLowerCase().includes(exerciseSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-dark-900 text-gray-100 flex flex-col md:flex-row font-sans print:bg-white">
      <aside className="hidden md:flex w-64 bg-dark-800 border-r border-white/5 flex-col print:hidden">
        <div className="p-8 border-b border-white/5 flex flex-col items-center">
           <Hexagon className="text-titan-500 fill-titan-500/20 mb-3" size={42} />
           <h1 className="text-2xl font-black tracking-tighter text-white">MVS</h1>
           <span className="text-[10px] uppercase tracking-[0.4em] text-titan-500 font-bold">PERFORMANCE</span>
        </div>
        <nav className="flex-1 p-4 space-y-2 mt-4">
          <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold uppercase ${activeTab === 'users' ? 'bg-titan-600/10 text-titan-500 border border-titan-500/20' : 'text-gray-400 hover:bg-white/5'}`}>
            <Users size={18} /> Clienti
          </button>
          <button onClick={() => setActiveTab('plans')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold uppercase ${activeTab === 'plans' ? 'bg-titan-600/10 text-titan-500 border border-titan-500/20' : 'text-gray-400 hover:bg-white/5'}`}>
            <Dumbbell size={18} /> Schede
          </button>
        </nav>
        <div className="p-6 border-t border-white/5 text-center">
          <button onClick={onLogout} className="text-red-400 uppercase text-xs font-bold tracking-wider hover:text-red-300 transition-colors">Logout System</button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-8 overflow-y-auto print:hidden">
        <header className="flex justify-between items-center mb-8">
          <div>
              <h2 className="text-3xl font-bold text-white tracking-tight">{activeTab === 'users' ? 'Gestione Clienti' : 'Libreria Schede'}</h2>
              <p className="text-xs text-zinc-500 uppercase tracking-widest mt-1">Database MVS Cloud</p>
          </div>
          <button onClick={() => activeTab === 'users' ? setShowUserModal(true) : openPlanModal(null)} className="bg-titan-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-titan-500 text-sm uppercase shadow-lg shadow-titan-500/20">
            <Plus size={18} /> Aggiungi
          </button>
        </header>

        {loading ? (
          <div className="text-center py-20">
              <div className="animate-spin w-10 h-10 border-4 border-titan-500 border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-titan-500 font-mono text-sm uppercase tracking-widest">Sincronizzazione Cloud...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {activeTab === 'users' ? (
                users.map(user => (
                    <div key={user.id} className="bg-dark-800 rounded-xl p-4 border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-titan-500/30 transition-all">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg bg-zinc-900 flex items-center justify-center text-titan-500 font-bold text-lg border border-white/5">{user.fullName.charAt(0)}</div>
                            <div>
                                <div className="font-bold text-white text-lg">{user.fullName}</div>
                                <div className="text-xs text-gray-500 uppercase tracking-widest">{user.username}</div>
                            </div>
                        </div>
                        <div className="flex gap-2">
                             <button onClick={() => openPlanModal(user)} className="px-4 py-2 bg-zinc-900 text-titan-400 rounded-lg text-xs font-bold uppercase border border-titan-500/20 hover:bg-titan-500 hover:text-white transition-all">Scheda</button>
                             <button onClick={() => handleDeleteUser(user.id)} className="p-2 text-zinc-400 hover:text-red-400 transition-colors"><Trash2 size={18}/></button>
                        </div>
                    </div>
                ))
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                   {plans.map(plan => (
                       <div key={plan.id} className="bg-dark-800 rounded-xl border border-white/5 p-5 hover:border-titan-500/30 transition-all">
                           <div className="flex justify-between items-start mb-2">
                               <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                               <div className="flex gap-1">
                                   <button onClick={() => setPrintingPlan(plan)} className="text-gray-500 hover:text-titan-500 p-1"><Printer size={16}/></button>
                                   <button onClick={() => openPlanModal(null, plan)} className="text-gray-500 hover:text-blue-400 p-1"><Edit2 size={16}/></button>
                                   <button onClick={async () => { if(confirm('Eliminare scheda?')){ await db.deletePlan(plan.id); refreshData(); } }} className="text-gray-500 hover:text-red-400 p-1"><Trash2 size={16}/></button>
                               </div>
                           </div>
                           <p className="text-[10px] font-mono text-gray-500 mb-4">{new Date(plan.createdAt).toLocaleDateString()}</p>
                           <div className="bg-dark-900 p-2 rounded text-[10px] text-titan-500 font-bold uppercase tracking-wider">{plan.days.length} Giorni Allenamento</div>
                       </div>
                   ))}
                </div>
            )}
            {((activeTab === 'users' && users.length === 0) || (activeTab === 'plans' && plans.length === 0)) && !loading && (
                <div className="text-center py-20 text-zinc-600 border-2 border-dashed border-zinc-800 rounded-2xl">
                    <p className="font-mono text-sm">Nessun dato trovato nel database.</p>
                </div>
            )}
          </div>
        )}
      </main>

      {/* Print Preview Modal */}
      {printingPlan && (
          <div className="fixed inset-0 z-[100] bg-dark-900 flex flex-col items-center justify-center p-4 print:p-0 print:block print:bg-white">
              <div className="absolute top-4 right-4 flex gap-4 print:hidden">
                  <button onClick={() => window.print()} className="px-6 py-2 bg-titan-600 text-white font-bold rounded-lg shadow-lg flex items-center gap-2 hover:bg-titan-500">
                      <Printer size={18}/> STAMPA SCHEDA
                  </button>
                  <button onClick={() => setPrintingPlan(null)} className="px-6 py-2 bg-white/10 text-white font-bold rounded-lg">CHIUDI</button>
              </div>
              <div className="bg-white text-black w-full max-w-[210mm] min-h-[297mm] p-10 md:p-14 shadow-2xl print:shadow-none print:w-full">
                  <div className="flex justify-between items-start border-b-4 border-titan-600 pb-6 mb-8">
                      <div>
                          <div className="flex items-center gap-2 mb-2">
                              <Hexagon size={32} className="text-titan-600 fill-titan-600/20" />
                              <h1 className="text-4xl font-black tracking-tighter">MVS</h1>
                          </div>
                          <div className="text-xs font-bold tracking-[0.4em] text-titan-600 uppercase">Performance System</div>
                      </div>
                      <div className="text-right">
                          <h2 className="text-2xl font-bold">{printingPlan.name}</h2>
                          <p className="text-sm text-gray-500 font-mono">ID: #{printingPlan.id.slice(-6).toUpperCase()}</p>
                      </div>
                  </div>
                  <div className="space-y-10">
                      {printingPlan.days.map((day, dIdx) => (
                          <div key={dIdx} className="break-inside-avoid">
                              <h4 className="bg-black text-white px-3 py-1 font-bold text-xs inline-block rounded mb-4 uppercase tracking-widest">{day.name}</h4>
                              <table className="w-full text-left text-sm border-collapse">
                                  <thead>
                                      <tr className="border-b-2 border-gray-300 text-gray-500 uppercase text-[10px] font-black">
                                          <th className="py-2">Esercizio</th>
                                          <th className="py-2 text-center">Serie</th>
                                          <th className="py-2 text-center">Reps</th>
                                          <th className="py-2 text-center">Rest</th>
                                      </tr>
                                  </thead>
                                  <tbody>
                                      {day.exercises.map((ex, eIdx) => (
                                          <tr key={eIdx} className="border-b border-gray-100">
                                              <td className="py-3 font-bold text-gray-900 leading-tight">
                                                  {ex.name}
                                                  <br/>
                                                  <span className="text-[9px] font-normal text-titan-600 uppercase tracking-widest">{ex.muscleGroup}</span>
                                              </td>
                                              <td className="py-3 text-center font-bold text-lg">{ex.sets}</td>
                                              <td className="py-3 text-center font-mono">{ex.reps}</td>
                                              <td className="py-3 text-center text-gray-500 font-mono">{ex.restSeconds}s</td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                          </div>
                      ))}
                  </div>
              </div>
          </div>
      )}

      {/* Plan Builder Modal */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-dark-900 z-50 flex flex-col md:flex-row print:hidden">
            <div className="hidden md:flex w-1/4 border-r border-white/5 flex-col bg-dark-800/50">
                <div className="p-4 border-b border-white/5">
                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-3 text-zinc-600" />
                        <input type="text" placeholder="Cerca esercizio..." className="w-full bg-dark-900 border border-zinc-800 rounded-lg py-2 pl-9 pr-3 text-xs" value={exerciseSearch} onChange={e => setExerciseSearch(e.target.value)} />
                    </div>
                    <button onClick={() => setShowCreateExerciseModal(true)} className="mt-3 w-full py-2 bg-titan-500/10 text-titan-500 text-[10px] font-bold uppercase tracking-widest border border-titan-500/20 hover:bg-titan-500 hover:text-white transition-all">+ NUOVO CUSTOM</button>
                </div>
                <div className="flex-1 overflow-y-auto p-2">
                    {filteredExercises.map(ex => (
                        <button key={ex.id} onClick={() => handleAddExerciseToPlan(ex.id)} className="w-full text-left p-3 rounded-lg hover:bg-titan-600/10 group mb-1 border border-transparent hover:border-titan-500/20 transition-all">
                            <div className="text-sm font-bold text-gray-200 group-hover:text-titan-500">{ex.name}</div>
                            <div className="text-[9px] text-gray-500 uppercase tracking-widest">{ex.muscleGroup}</div>
                        </button>
                    ))}
                </div>
            </div>
            <div className="flex-1 flex flex-col bg-dark-900">
                <div className="p-6 border-b border-white/5 bg-dark-800">
                    <div className="flex justify-between items-center mb-6">
                        <input type="text" className="bg-transparent text-3xl font-black text-white outline-none tracking-tighter w-full focus:border-b border-titan-500" placeholder="NOME SCHEDA" value={planName} onChange={e => setPlanName(e.target.value)} />
                        <button onClick={() => setShowPlanModal(false)} className="ml-4 p-2 text-zinc-500 hover:text-white"><X size={24} /></button>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                        {days.map((day, i) => (
                            <button key={i} onClick={() => setActiveDayIndex(i)} className={`px-5 py-2.5 rounded-lg font-bold text-[10px] uppercase tracking-widest whitespace-nowrap transition-all ${activeDayIndex === i ? 'bg-titan-600 text-white shadow-lg shadow-titan-500/20' : 'bg-dark-900 text-zinc-500 hover:text-zinc-300'}`}>{day.name}</button>
                        ))}
                        <button onClick={addNewDay} className="px-4 py-2 bg-dark-900 text-titan-500 font-bold hover:bg-zinc-800 transition-colors">+</button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {days[activeDayIndex]?.exercises.map((ex, exIdx) => (
                        <div key={exIdx} className="bg-dark-800 rounded-xl p-5 border border-white/5 relative group hover:border-titan-500/20 transition-all">
                             <div className="flex justify-between mb-4">
                                 <div>
                                     <div className="font-bold text-titan-500 text-xs uppercase tracking-widest">{ex.muscleGroup}</div>
                                     <div className="font-black text-white text-lg tracking-tight">{ex.name}</div>
                                 </div>
                                 <button onClick={() => handleRemoveExercise(activeDayIndex, exIdx)} className="p-2 text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={16}/></button>
                             </div>
                             <div className="grid grid-cols-3 gap-4">
                                 <div>
                                     <label className="text-[9px] uppercase font-black text-zinc-600 block mb-1">Set</label>
                                     <input type="number" className="w-full bg-dark-900 border border-zinc-800 p-2 rounded text-sm text-center font-bold" value={ex.sets} onChange={e => handleUpdateExerciseDetail(activeDayIndex, exIdx, 'sets', e.target.value)} />
                                 </div>
                                 <div>
                                     <label className="text-[9px] uppercase font-black text-zinc-600 block mb-1">Rep</label>
                                     <input type="text" className="w-full bg-dark-900 border border-zinc-800 p-2 rounded text-sm text-center font-bold" value={ex.reps} onChange={e => handleUpdateExerciseDetail(activeDayIndex, exIdx, 'reps', e.target.value)} />
                                 </div>
                                 <div>
                                     <label className="text-[9px] uppercase font-black text-zinc-600 block mb-1">Rest (s)</label>
                                     <input type="number" className="w-full bg-dark-900 border border-zinc-800 p-2 rounded text-sm text-center font-bold" value={ex.restSeconds} onChange={e => handleUpdateExerciseDetail(activeDayIndex, exIdx, 'restSeconds', e.target.value)} />
                                 </div>
                             </div>
                        </div>
                    ))}
                    {days[activeDayIndex]?.exercises.length === 0 && (
                        <div className="text-center py-20 text-zinc-700 border-2 border-dashed border-zinc-800 rounded-2xl">
                             <p className="text-xs uppercase font-bold tracking-[0.2em]">Seleziona esercizi dalla libreria</p>
                        </div>
                    )}
                </div>
                <div className="p-6 bg-dark-800 border-t border-white/5">
                    <button onClick={handleSavePlan} disabled={loading} className="w-full py-4 bg-titan-600 text-white font-black rounded-xl uppercase tracking-widest shadow-lg shadow-titan-500/30 disabled:opacity-50 hover:bg-titan-500 transition-all flex items-center justify-center gap-3">
                        {loading && <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>}
                        Sincronizza al Database
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* User Creation Modal */}
      {showUserModal && (
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-dark-800 w-full max-w-md rounded-3xl p-8 border border-titan-500/20 shadow-2xl">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-titan-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-titan-500/20"><UserCog size={32} className="text-titan-500" /></div>
                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Nuovo Atleta MVS</h3>
                    <p className="text-zinc-500 text-sm mt-1">Registra un nuovo profilo nel cloud.</p>
                </div>
                <div className="space-y-4">
                    <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-zinc-600 ml-1">Nome Completo</label>
                        <input type="text" className="w-full bg-dark-900 border border-zinc-800 p-3 rounded-xl outline-none focus:ring-1 ring-titan-500 transition-all" placeholder="es. Marco Rossi" onChange={e => setNewUser({...newUser, fullName: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-zinc-600 ml-1">ID Accesso (Username)</label>
                        <input type="text" className="w-full bg-dark-900 border border-zinc-800 p-3 rounded-xl outline-none focus:ring-1 ring-titan-500 transition-all" placeholder="es. marco.mvs" onChange={e => setNewUser({...newUser, username: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-zinc-600 ml-1">Password</label>
                        <input type="text" className="w-full bg-dark-900 border border-zinc-800 p-3 rounded-xl outline-none focus:ring-1 ring-titan-500 transition-all" placeholder="••••••••" onChange={e => setNewUser({...newUser, password: e.target.value})} />
                    </div>
                </div>
                <div className="mt-8 flex gap-3">
                    <button onClick={() => setShowUserModal(false)} className="flex-1 py-3 text-zinc-500 font-bold text-xs uppercase hover:text-white transition-colors">Annulla</button>
                    <button onClick={handleSaveUser} className="flex-1 py-3 bg-titan-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-titan-500 transition-all">Salva nel Cloud</button>
                </div>
            </div>
          </div>
      )}

      {/* Custom Exercise Modal */}
      {showCreateExerciseModal && (
          <div className="fixed inset-0 bg-black/95 z-[70] flex items-center justify-center p-4">
              <div className="bg-dark-800 w-full max-w-lg rounded-3xl p-8 border border-white/5">
                  <h3 className="text-xl font-black text-white mb-6 uppercase tracking-tighter">Crea Esercizio Personalizzato</h3>
                  <div className="space-y-4">
                      <input type="text" placeholder="Nome Esercizio" className="w-full bg-dark-900 border border-zinc-800 p-3 rounded-xl text-white outline-none focus:ring-1 ring-titan-500" value={newCustomEx.name || ''} onChange={e => setNewCustomEx({...newCustomEx, name: e.target.value})} />
                      <input type="text" placeholder="Gruppo Muscolare (es. Quadricipiti)" className="w-full bg-dark-900 border border-zinc-800 p-3 rounded-xl text-white outline-none focus:ring-1 ring-titan-500" value={newCustomEx.muscleGroup || ''} onChange={e => setNewCustomEx({...newCustomEx, muscleGroup: e.target.value})} />
                      <textarea placeholder="Breve descrizione dell'esecuzione..." className="w-full bg-dark-900 border border-zinc-800 p-3 rounded-xl text-white h-24 outline-none focus:ring-1 ring-titan-500" value={newCustomEx.description || ''} onChange={e => setNewCustomEx({...newCustomEx, description: e.target.value})} />
                  </div>
                  <div className="flex justify-end gap-3 mt-8">
                      <button onClick={() => setShowCreateExerciseModal(false)} className="px-6 py-2 text-zinc-500 font-bold text-xs uppercase">Chiudi</button>
                      <button onClick={handleCreateCustomExercise} className="px-8 py-3 bg-titan-600 text-white font-black rounded-xl text-xs uppercase tracking-widest">Crea Esercizio</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};