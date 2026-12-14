import { FunctionsHttpError, type Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/api';
import type { CaptchaChallenge, CaptchaProof, LoginCredentials, RegistrationDetails } from '@/types/auth';
async function invoke<T>(body: object): Promise<T> {
 const { data, error } = await supabase.functions.invoke('terrabuild-auth', { body });
 if (error) {
  let message = error.message;
  if (error instanceof FunctionsHttpError) {
   const text = await error.context.text();
   let payload: { error?: string } | null = null;
   try { payload = JSON.parse(text) as { error?: string }; } catch { /* Expected non-JSON gateway response. */ }
   message = payload?.error || 'Authentication service unavailable. Please try again.';
  }
  throw new Error(message);
 }
 if (!data) throw new Error('Authentication service returned an empty response.');
 return data as T;
}
export const createCaptcha = () => invoke<CaptchaChallenge>({ action: 'challenge' });
export const authenticate = (credentials: LoginCredentials) => invoke<{ session: Session }>({ action: 'login', ...credentials });
export const sendRegistrationOtp = (details: RegistrationDetails, captcha: CaptchaProof) => invoke<{ ok: boolean }>({ action: 'register', ...details, captcha });
export const sendRecoveryOtp = (email: string, captcha: CaptchaProof) => invoke<{ ok: boolean }>({ action: 'recover', email, captcha });
