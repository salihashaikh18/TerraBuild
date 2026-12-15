import { createContext, useContext, useState, useEffect, useCallback, useRef, type ReactNode } from 'react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { supabase, setRememberSession, clearRememberSession } from '@/lib/api';
import { authenticate } from '@/lib/authGateway';
import { validateSession } from '@/lib/auth';
import type { LoginCredentials, TerraSession } from '@/types/auth';
interface SessionState { session: TerraSession | null; loading: boolean; recovery: boolean; signIn: (credentials: LoginCredentials) => Promise<TerraSession>; logout: () => Promise<void>; refresh: () => Promise<void>; }
const Context = createContext<SessionState | undefined>(undefined);
export function SessionProvider({ children }: { children: ReactNode }) {
 const queryClient = useQueryClient();
 const [session, setSession] = useState<TerraSession | null>(null);
 const [loading, setLoading] = useState(true);
 const [recovery, setRecovery] = useState(false);
 const mounted = useRef(true);
 const revision = useRef(0);
 const refresh = useCallback(async () => {
  const request = ++revision.current;
  const verified = await validateSession();
  if (mounted.current && request === revision.current) {
   if (!verified) queryClient.clear();
   setSession(verified);
   setLoading(false);
  }
 }, [queryClient]);
 const logout = useCallback(async () => {
  const { error: revokeError } = await supabase.rpc('terrabuild_revoke_sessions');
  if (revokeError) {
   const { data: { user }, error: userError } = await supabase.auth.getUser();
   if (!userError && user) throw new Error('Unable to revoke your session. Reconnect and try again.');
  }
  const { error } = await supabase.auth.signOut({ scope: 'global' });
  if (error) {
   const { data: { user }, error: userError } = await supabase.auth.getUser();
   if (!userError && user) throw new Error('Unable to end your session. Check your connection and try again.');
   await supabase.auth.signOut({ scope: 'local' });
  }
  clearRememberSession();
  revision.current += 1; setSession(null); setRecovery(false); queryClient.clear();
 }, [queryClient]);
 const signIn = useCallback(async (credentials: LoginCredentials) => {
  const { session: result } = await authenticate(credentials);
  setRememberSession(!!credentials.remember);
  const { error } = await supabase.auth.setSession({ access_token: result.access_token, refresh_token: result.refresh_token });
  if (error) throw new Error('Unable to establish a session. Please log in again.');
  const verified = await validateSession();
  if (!verified || (credentials.expectedRole && verified.role !== credentials.expectedRole)) {
   await supabase.auth.signOut({ scope: 'local' });
   throw new Error('Your account has no active authorized role. Contact your administrator.');
  }
  revision.current += 1; queryClient.clear(); setSession(verified); setRecovery(false); setLoading(false);
  return verified;
 }, [queryClient]);
 useEffect(() => {
  mounted.current = true;
  localStorage.removeItem('terrabuild-demo'); // Remove the former forgeable simulated session.
  const fail = () => { if (mounted.current) { revision.current += 1; queryClient.clear(); setSession(null); setLoading(false); } };
  void supabase.auth.getSession().then(({ data, error }) => {
   if (error || !data.session) { if (mounted.current) setLoading(false); return; }
   void refresh().catch(fail);
  }).catch(fail);
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
   if (!mounted.current) return;
   if (event === 'SIGNED_OUT') { revision.current += 1; queryClient.clear(); setSession(null); setRecovery(false); setLoading(false); return; }
   if (event === 'PASSWORD_RECOVERY') setRecovery(true);
   if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED' || event === 'PASSWORD_RECOVERY') {
    setLoading(false); // Second initialization safety path; do not await inside Auth callback.
    queueMicrotask(() => { void refresh().catch(fail); });
   }
  });
  return () => { mounted.current = false; revision.current += 1; subscription.unsubscribe(); };
 }, [refresh, queryClient]);
 useEffect(() => {
  if (!session) return;
  let idle: ReturnType<typeof setTimeout>;
  const expire = () => {
   void logout().then(() => toast.info('Your inactive session ended. Please log in again.')).catch(() => {
    void supabase.auth.signOut({ scope: 'local' }).then(() => { setSession(null); toast.error('Session ended locally. Reconnect to revoke other sessions.'); });
   });
  };
  const activity = () => { clearTimeout(idle); idle = setTimeout(expire, 30 * 60_000); };
  const verify = () => {
   void refresh().catch(() => {
    void supabase.auth.signOut({ scope: 'local' });
    queryClient.clear();
    setSession(null);
    toast.error('Session verification failed. Please log in again.');
   });
  };
  const onVisibility = () => { if (document.visibilityState === 'visible') verify(); };
  activity();
  const interval = setInterval(verify, 60_000);
  const events = ['pointerdown', 'keydown', 'touchstart'] as const;
  events.forEach(event => window.addEventListener(event, activity, { passive: true }));
  document.addEventListener('visibilitychange', onVisibility);
  return () => { clearTimeout(idle); clearInterval(interval); events.forEach(event => window.removeEventListener(event, activity)); document.removeEventListener('visibilitychange', onVisibility); };
 }, [session?.id, refresh, logout, queryClient]);
 return <Context.Provider value={{ session, loading, recovery, signIn, logout, refresh }}>{children}</Context.Provider>;
}
export function useSession() { const context = useContext(Context); if (!context) throw new Error('SessionProvider is required'); return context; }
