import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { db } from '../db';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  error: string | null;
  loading: boolean;
  login: (loginId: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      error: null,
      loading: false,
      login: async (loginId, password) => {
        set({ loading: true, error: null });
        const found = await db.users
          .where('loginId')
          .equals(loginId.trim().toLowerCase())
          .first();
        if (!found || found.password !== password) {
          set({
            loading: false,
            error: 'Invalid Login ID or password.',
            user: null,
          });
          return false;
        }
        set({ loading: false, error: null, user: found });
        return true;
      },
      logout: () => set({ user: null, error: null }),
    }),
    { name: 'hal-hub-auth' },
  ),
);
