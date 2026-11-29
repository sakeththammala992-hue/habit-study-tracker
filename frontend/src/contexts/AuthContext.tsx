import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authApi } from '../services/api';

export interface User { id: string; name: string; email: string; xp: number; level: number; avatar?: string; bio?: string; }
interface AuthCtx { user: User | null; loading: boolean; login: (e: string, p: string) => Promise<void>; register: (n: string, e: string, p: string) => Promise<void>; logout: () => void; refresh: () => Promise<void>; }
const Ctx = createContext<AuthCtx>(null as any);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try { const { data } = await authApi.me(); setUser(data); localStorage.setItem('user', JSON.stringify(data)); }
    catch { setUser(null); localStorage.removeItem('token'); localStorage.removeItem('user'); }
    finally { setLoading(false); }
  };
  useEffect(() => { if (localStorage.getItem('token')) refresh(); else setLoading(false); }, []);

  const save = (data: any) => { localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(data.user)); setUser(data.user); };
  const login = async (email: string, password: string) => { const { data } = await authApi.login(email, password); save(data); };
  const register = async (name: string, email: string, password: string) => { const { data } = await authApi.register(name, email, password); save(data); };
  const logout = () => { localStorage.removeItem('token'); localStorage.removeItem('user'); setUser(null); };

  return <Ctx.Provider value={{ user, loading, login, register, logout, refresh }}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);
