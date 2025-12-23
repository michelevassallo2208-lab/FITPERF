import { User, WorkoutPlan, Role, Exercise } from '../types';
import { STANDARD_EXERCISES } from '../constants';

const API_BASE = '/api';

const safeFetch = async (url: string, options?: RequestInit) => {
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
        const text = await res.text();
        console.error(`API Error ${res.status}: ${text}`);
        return null;
    }
    return await res.json();
  } catch (e) {
    console.error(`Fetch error for ${url}:`, e);
    return null;
  }
};

export const db = {
  getUsers: async (): Promise<User[]> => {
    const data = await safeFetch(`${API_BASE}/users`);
    return data || [];
  },

  hasAdmin: async (): Promise<boolean> => {
    const users = await db.getUsers();
    return users.some(u => u.role === Role.ADMIN);
  },

  saveUser: async (user: User) => {
    await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
  },

  updateUser: async (updatedUser: User) => {
    await fetch(`${API_BASE}/users`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedUser),
    });
  },

  deleteUser: async (id: string) => {
    await fetch(`${API_BASE}/users?id=${id}`, { method: 'DELETE' });
  },

  getPlans: async (): Promise<WorkoutPlan[]> => {
    const data = await safeFetch(`${API_BASE}/plans`);
    return data || [];
  },

  savePlan: async (plan: WorkoutPlan) => {
    await fetch(`${API_BASE}/plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(plan),
    });
  },

  deletePlan: async (id: string) => {
    await fetch(`${API_BASE}/plans?id=${id}`, { method: 'DELETE' });
  },

  getCustomExercises: async (): Promise<Exercise[]> => {
    const data = await safeFetch(`${API_BASE}/exercises`);
    return data || [];
  },

  saveCustomExercise: async (exercise: Exercise) => {
    await fetch(`${API_BASE}/exercises`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(exercise),
    });
  },

  getAllExercises: async (): Promise<Exercise[]> => {
    const custom = await db.getCustomExercises();
    return [...STANDARD_EXERCISES, ...custom];
  },

  getPlanById: async (id: string): Promise<WorkoutPlan | undefined> => {
    const plans = await db.getPlans();
    return plans.find(p => p.id === id);
  },

  getStandardExercises: () => STANDARD_EXERCISES,
};