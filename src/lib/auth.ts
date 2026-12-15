import { supabase } from '@/lib/api';
import { ROLES } from '@/constants/data';
import { registrationPasswordSchema } from '@/lib/validations';
import type { AccountContext, RegistrationDetails, TerraSession } from '@/types/auth';
import type { User } from '@supabase/supabase-js';
export function mapUser(user: User, account: AccountContext, expires: number): TerraSession {
 return { id: user.id, email: user.email || '', name: account.full_name, username: account.username, role: account.role, mobile: account.mobile || '', city: account.city, demo: account.is_demo, expires };
}
export async function validateSession(): Promise<TerraSession | null> {
 const { data: { session }, error: sessionError } = await supabase.auth.getSession();
 if (sessionError) throw sessionError;
 if (!session) return null;
 // getUser validates the JWT with the backend; stored browser objects never grant access.
 const { data: { user }, error } = await supabase.auth.getUser();
 if (error || !user) throw new Error('Your session has expired. Please log in again.');
 const { data, error: roleError } = await supabase.rpc('terrabuild_account_context');
 if (roleError) throw new Error('Unable to verify your role. Please try again.');
 const account = (data as AccountContext[] | null)?.[0];
 if (!account || !ROLES.some(r => r.id === account.role) || (account.is_demo && !import.meta.env.DEV)) {
  await supabase.auth.signOut({ scope: 'local' });
  return null;
 }
 return mapUser(user, account, (session.expires_at || 0) * 1000);
}
export async function completeRegistration(details: RegistrationDetails, token: string, password: string) {
 if (!registrationPasswordSchema.safeParse(password).success) {
  throw new Error('Password must be exactly 8 characters combining letters and numbers.');
 }
 const { error } = await supabase.auth.verifyOtp({ email: details.email, token, type: 'email' });
 if (error) throw new Error('Verification code is invalid or expired. Request a new code.');
 try {
  const { error: passwordError } = await supabase.auth.updateUser({ password });
  if (passwordError) throw passwordError;
  const { error: profileError } = await supabase.rpc('terrabuild_complete_registration', {
   p_username: details.username, p_name: details.name, p_mobile: details.mobile.replace(/[\s-]/g, ''), p_role: details.role,
  });
  if (profileError) throw new Error(profileError.code === '23505' ? 'An account already uses this username or mobile number. Log in if you already registered.' : profileError.message);
  const { error: revokeError } = await supabase.rpc('terrabuild_revoke_sessions');
  if (revokeError) throw revokeError;
  const { error: logoutError } = await supabase.auth.signOut({ scope: 'global' });
  if (logoutError) throw logoutError;
 } catch (e) {
  await supabase.auth.signOut({ scope: 'local' });
  throw e;
 }
}
export async function recoverPassword(email: string, token: string, password: string) {
 const { error } = await supabase.auth.verifyOtp({ email, token, type: 'recovery' });
 if (error) throw new Error('Recovery code is invalid or expired. Request a new code.');
 const { error: updateError } = await supabase.auth.updateUser({ password });
 if (updateError) throw updateError;
 const { error: revokeError } = await supabase.rpc('terrabuild_revoke_sessions');
 if (revokeError) throw revokeError;
 const { error: logoutError } = await supabase.auth.signOut({ scope: 'global' });
 if (logoutError) throw logoutError;
}
export async function updateAuthenticatedPassword(password: string) {
 const { error } = await supabase.auth.updateUser({ password });
 if (error) throw error;
}
export async function saveProfile(name: string, mobile: string, city: string) {
 const { data, error } = await supabase.rpc('terrabuild_update_profile', { p_name: name, p_mobile: mobile.replace(/[\s-]/g, ''), p_city: city });
 if (error) throw new Error(error.code === '23505' ? 'This mobile number is already registered.' : error.message);
 return data;
}
