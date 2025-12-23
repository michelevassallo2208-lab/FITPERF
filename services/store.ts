import { User, WorkoutPlan, Role, Exercise } from '../types';
import { STANDARD_EXERCISES } from '../constants';

const API_BASE = '/api';

export const db = {
  // --- USERS ---
  getUsers: async (): Promise<User[]> => {
    try {
      const res = await fetch(`${API_BASE}/users`);
      if (!res.ok) throw new Error('Failed to fetch users');
      return await res.json();
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  hasAdmin: async (): Promise<boolean> => {
    const users = await db.getUsers();
    return users.some(u => u.role === Role.ADMIN);
  },

  saveUser: async (user: User) => {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    if (!res.ok) throw new Error('Failed to save user');
  },

  updateUser: async (updatedUser: User) => {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedUser),
    });
    if (!res.ok) throw new Error('Failed to update user');
  },

  deleteUser: async (id: string) => {
    const res = await fetch(`${API_BASE}/users?id=${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete user');
  },

  // --- PLANS ---
  getPlans: async (): Promise<WorkoutPlan[]> => {
    try {
      const res = await fetch(`${API_BASE}/plans`);
      if (!res.ok) throw new Error('Failed to fetch plans');
      return await res.json();
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  savePlan: async (plan: WorkoutPlan) => {
    const res = await fetch(`${API_BASE}/plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(plan),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to save plan');
    }
  },

  deletePlan: async (id: string) => {
    const res = await fetch(`${API_BASE}/plans?id=${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete plan');
  },

  // --- EXERCISES ---
  getCustomExercises: async (): Promise<Exercise[]> => {
    try {
      const res = await fetch(`${API_BASE}/exercises`);
      if (!res.ok) return [];
      return await res.json();
    } catch (e) {
      return [];
    }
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

  // --- HELPERS ---
  getPlanById: async (id: string): Promise<WorkoutPlan | undefined> => {
    const plans = await db.getPlans();
    return plans.find(p => p.id === id);
  },

  getStandardExercises: () => STANDARD_EXERCISES,
};