import { createClient } from '@supabase/supabase-js';
const PERSIST_KEY = 'terrabuild-auth-remember';
const storage = {
 getItem: (key: string) => localStorage.getItem(PERSIST_KEY) === 'true' ? localStorage.getItem(key) : sessionStorage.getItem(key),
 setItem: (key: string, value: string) => {
  const remember = localStorage.getItem(PERSIST_KEY) === 'true';
  (remember ? sessionStorage : localStorage).removeItem(key);
  (remember ? localStorage : sessionStorage).setItem(key, value);
 },
 removeItem: (key: string) => { localStorage.removeItem(key); sessionStorage.removeItem(key); },
};
export function setRememberSession(remember: boolean) { localStorage.setItem(PERSIST_KEY, String(remember)); }
export function clearRememberSession() { localStorage.removeItem(PERSIST_KEY); }
// One client only. Auth tokens are SDK-managed; passwords are never persisted.
export const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
 auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storage, storageKey: 'terrabuild-auth' },
});
