import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';

export interface User {
  email: string;
  username: string;
  avatar: string;
  xp: number;
  createdAt: number;
}

const STORAGE_KEY = 'knowledge_league_user';

const AVATARS = [
  { id: 'flame', emoji: '🔥', gradient: 'from-orange-400 to-red-500' },
  { id: 'bolt', emoji: '⚡', gradient: 'from-yellow-400 to-amber-500' },
  { id: 'diamond', emoji: '💎', gradient: 'from-cyan-400 to-blue-500' },
  { id: 'star', emoji: '⭐', gradient: 'from-amber-300 to-yellow-500' },
  { id: 'crown', emoji: '👑', gradient: 'from-yellow-400 to-orange-500' },
  { id: 'rocket', emoji: '🚀', gradient: 'from-sky-400 to-indigo-500' },
  { id: 'brain', emoji: '🧠', gradient: 'from-pink-400 to-rose-500' },
  { id: 'shield', emoji: '🛡️', gradient: 'from-emerald-400 to-teal-500' },
] as const;

export { AVATARS };

interface UserContextValue {
  user: User | null;
  loading: boolean;
  signUp: (email: string, password: string) => void;
  signIn: (email: string, password: string) => boolean;
  completeOnboarding: (username: string, avatar: string) => void;
  logout: () => void;
  addXP: (amount: number) => void;
}

const UserContext = createContext<UserContextValue | null>(null);

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as User;
        if (parsed.email && parsed.username) {
          setUser(parsed);
        }
      }
    } catch {
      // ignore corrupt data
    }
    setLoading(false);
  }, []);

  const persist = useCallback((u: User) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
  }, []);

  const signUp = useCallback((email: string, _password: string) => {
    const newUser: User = {
      email,
      username: '',
      avatar: '',
      xp: 0,
      createdAt: Date.now(),
    };
    persist(newUser);
    setUser(newUser);
  }, [persist]);

  const signIn = useCallback((email: string, _password: string): boolean => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const existing = JSON.parse(raw) as User;
        if (existing.email === email) {
          setUser(existing);
          return true;
        }
      }
    } catch {
      // ignore
    }
    return false;
  }, []);

  const completeOnboarding = useCallback((username: string, avatar: string) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, username, avatar };
      persist(updated);
      return updated;
    });
  }, [persist]);

  const addXP = useCallback((amount: number) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, xp: prev.xp + amount };
      persist(updated);
      return updated;
    });
  }, [persist]);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  return (
    <UserContext.Provider value={{ user, loading, signUp, signIn, completeOnboarding, logout, addXP }}>
      {children}
    </UserContext.Provider>
  );
}
