import React, { useEffect, useState } from 'react';
import { User, WorkoutPlan, WorkoutExercise, WorkoutDay } from '../types';
import { db } from '../services/store';
import { LogOut, Clock, RotateCcw, X, Info, Dumbbell, Calendar, CheckCircle2, Activity, Play, Repeat, Hexagon } from 'lucide-react';

interface ClientPortalProps {
  user: User;
  onLogout: () => void;
}

export const ClientPortal: React.FC<ClientPortalProps> = ({ user, onLogout }) => {
  const [plan, setPlan] = useState<WorkoutPlan | null>(null);
  const [selectedDay, setSelectedDay] = useState<WorkoutDay | null>(null);
  const [selectedExercise, setSelectedExercise] = useState<WorkoutExercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);

  useEffect(() => {
    const fetchPlan = async () => {
      if (user.assignedPlanId) {
        const p = await db.getPlanById(user.assignedPlanId);
        if (p) {
          setPlan(p);
          if (p.days.length > 0) setSelectedDay(p.days[0]);
        }
      }
      setLoading(false);
    };
    fetchPlan();
  }, [user]);

  const toggleExerciseStatus = (exId: string, e?: React.MouseEvent) => {
      e?.stopPropagation();
      setCompletedExercises(prev => prev.includes(exId) ? prev.filter(id => id !== exId) : [...prev, exId]);
  };

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center text-titan-500 animate-pulse">Caricamento MVS Performance...</div>;

  if (!plan) {
      return (
          <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center text-white">
              <Hexagon size={64} className="text-zinc-800 mb-6 animate-pulse" />
              <h1 className="text-2xl font-bold mb-2">Benvenuto, {user.fullName}</h1>
              <p className="text-zinc-500">Il tuo coach non ha ancora assegnato una scheda attiva.</p>
              <button onClick={onLogout} className="mt-8 text-sm text-titan-500 font-bold uppercase tracking-wider">Esci</button>
          </div>
      )
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans pb-10">
      <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-white/10 px-4 py-4 flex justify-between items-center">
         <div className="flex items-center gap-1.5">
             <Hexagon size={16} className="text-titan-500 fill-titan-500" />
             <h1 className="text-lg font-black tracking-tighter italic">MVS<span className="text-titan-500 not-italic font-normal ml-1 text-xs tracking-widest">PERFORMANCE</span></h1>
         </div>
         <button onClick={onLogout} className="text-zinc-500 hover:text-white"><LogOut size={20} /></button>
      </header>

      <div className="bg-black border-b border-white/5 sticky top-[72px] z-30 flex overflow-x-auto px-4 py-3 gap-3">
          {plan.days.map((day) => (
              <button key={day.id} onClick={() => setSelectedDay(day)} className={`flex-shrink-0 px-6 py-2.5 rounded-lg text-xs font-bold uppercase transition-all border ${selectedDay?.id === day.id ? 'bg-titan-600 border-titan-500 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}`}>{day.name}</button>
          ))}
      </div>

      <main className="p-4 max-w-xl mx-auto">
          {selectedDay && (
              <div className="space-y-4">
                  {selectedDay.exercises.map((ex, idx) => {
                      const done = completedExercises.includes(ex.id);
                      return (
                        <div key={idx} onClick={() => setSelectedExercise(ex)} className={`rounded-2xl p-1 pr-4 flex gap-4 items-center cursor-pointer border ${done ? 'bg-titan-900/20 border-titan-500/50' : 'bg-zinc-900 border-transparent'}`}>
                            <div className={`w-24 h-24 rounded-xl flex items-center justify-center flex-shrink-0 ${done ? 'bg-titan-500 text-black' : 'bg-zinc-800 text-zinc-600'}`}>{done ? <CheckCircle2 size={32} /> : <Dumbbell size={32} />}</div>
                            <div className="flex-1 py-2">
                                <h3 className={`font-bold text-base mb-1 ${done ? 'text-titan-500 line-through' : 'text-white'}`}>{ex.name}</h3>
                                <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mb-2">{ex.muscleGroup}</p>
                                <div className="flex items-center gap-2"><div className="px-3 py-1 bg-zinc-800 text-titan-400 rounded text-xs font-mono font-bold">{ex.sets} x {ex.reps}</div></div>
                            </div>
                            <button onClick={(e) => toggleExerciseStatus(ex.id, e)} className={`w-10 h-10 rounded-full flex items-center justify-center border ${done ? 'bg-titan-500 border-titan-500 text-black' : 'border-zinc-700'}`}><CheckCircle2 size={20} /></button>
                        </div>
                      );
                  })}
              </div>
          )}
      </main>

      {selectedExercise && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-white/10 bg-zinc-900/50">
                <span className="text-xs font-bold bg-titan-500 text-black px-2 py-1 rounded uppercase">{selectedExercise.muscleGroup}</span>
                <button onClick={() => setSelectedExercise(null)} className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center"><X size={20} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
                <h2 className="text-3xl font-black text-center mb-10 tracking-tighter">{selectedExercise.name}</h2>
                <div className="grid grid-cols-3 gap-4 mb-8">
                    <div className="bg-zinc-900 rounded-2xl p-4 text-center">
                        <div className="text-xl font-bold text-white">{selectedExercise.sets}</div>
                        <div className="text-[10px] text-zinc-500 uppercase font-bold">Set</div>
                    </div>
                    <div className="bg-zinc-900 rounded-2xl p-4 text-center">
                        <div className="text-xl font-bold text-white">{selectedExercise.reps}</div>
                        <div className="text-[10px] text-zinc-500 uppercase font-bold">Rep</div>
                    </div>
                    <div className="bg-zinc-900 rounded-2xl p-4 text-center">
                        <div className="text-xl font-bold text-white">{selectedExercise.restSeconds}s</div>
                        <div className="text-[10px] text-zinc-500 uppercase font-bold">Rest</div>
                    </div>
                </div>
                <div className="bg-zinc-900/50 p-6 rounded-2xl border border-white/5 mb-6">
                    <h4 className="text-xs font-bold text-titan-500 uppercase mb-2">Esecuzione</h4>
                    <p className="text-zinc-400 text-sm leading-relaxed">{selectedExercise.description}</p>
                </div>
                <div className="space-y-2">
                    {selectedExercise.tips.map((tip, i) => (
                        <div key={i} className="flex gap-3 text-sm text-zinc-500 bg-zinc-900/20 p-3 rounded-lg"><CheckCircle2 size={16} className="text-titan-500 shrink-0 mt-0.5" />{tip}</div>
                    ))}
                </div>
            </div>
            <div className="p-4 bg-black border-t border-white/10">
                 <button onClick={() => { toggleExerciseStatus(selectedExercise.id); setSelectedExercise(null); }} className="w-full py-4 bg-titan-600 text-white font-black rounded-xl uppercase tracking-widest">SEGNA COME FATTO</button>
            </div>
        </div>
      )}
    </div>
  );
};

const CheckCircle2 = ({size, className}: {size?: number, className?: string}) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size||24} height={size||24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
);