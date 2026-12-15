import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { glyphPath } from './captchaGlyphs.ts';
export const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } });
export function authClient() { return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { auth: { persistSession: false, autoRefreshToken: false } }); }
export async function hash(value: string) {
 const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
 return Array.from(new Uint8Array(bytes)).map(b => b.toString(16).padStart(2, '0')).join('');
}
export async function rateLimit(req: Request, identity: string, action: string) {
 const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('cf-connecting-ip') || 'unknown';
 for (const subject of [`ip:${ip}`, ...(identity ? [`identity:${identity}`] : [])]) {
  const { data, error } = await admin.rpc('terrabuild_check_rate', { p_subject: await hash(`${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}:${action}:${subject}`), p_limit: action === 'challenge' ? 40 : 10 });
  if (error) { console.error('Security rate check failed:', error.code); throw new Error('Authentication service temporarily unavailable.'); }
  if (!data) return false;
 }
 return true;
}
export async function makeCaptcha() {
 const id = crypto.randomUUID();
 const alphabet = '23456789';
 const bytes = crypto.getRandomValues(new Uint8Array(6));
 const answer = Array.from(bytes).map(b => alphabet[b % alphabet.length]).join('');
 const expiresAt = new Date(Date.now() + 5 * 60_000).toISOString();
 const { error } = await admin.from('terrabuild_captcha_challenges').insert({ id, answer_hash: await hash(`${id}:${answer}`), expires_at: expiresAt });
 if (error) { console.error('CAPTCHA creation failed:', error.code); throw new Error('Unable to create a security challenge.'); }
 const chars = answer.split('').map((c, i) => glyphPath(c, 20 + i * 32, (bytes[i] % 17) - 8)).join('');
 const lines = Array.from(crypto.getRandomValues(new Uint8Array(16))).slice(0, 8).map((b, i) => `<path d="M0 ${b % 68} Q100 ${bytes[i % 6] % 68} 224 ${(b + 29) % 68}" stroke="#166534" stroke-opacity=".28" fill="none"/>`).join('');
 return { id, expiresAt, image: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 224 68"><rect width="224" height="68" rx="8" fill="#F5F1E8"/>${lines}${chars}</svg>` };
}
export async function verifyCaptcha(proof: unknown) {
 const p = proof as { id?: unknown; answer?: unknown } | null;
 if (!p || typeof p.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(p.id) || typeof p.answer !== 'string' || p.answer.length > 16) return false;
 const { data, error } = await admin.rpc('terrabuild_consume_captcha', { p_id: p.id, p_hash: await hash(`${p.id}:${p.answer.trim().toUpperCase()}`) });
 if (error) { console.error('CAPTCHA check failed:', error.code); return false; }
 return data === true;
}
export function sessionId(token: string): string {
 const payload = token.split('.')[1]?.replace(/-/g, '+').replace(/_/g, '/') || '';
 const padded = payload.padEnd(Math.ceil(payload.length / 4) * 4, '=');
 const claims = JSON.parse(atob(padded)) as { session_id?: string };
 if (!claims.session_id || !/^[a-f0-9-]{36}$/i.test(claims.session_id)) throw new Error('Invalid backend session.');
 return claims.session_id;
}
export function developmentOrigin(req: Request) {
 const allowed = (Deno.env.get('TERRABUILD_DEVELOPMENT_ORIGINS') || '').split(',').map(s => s.trim()).filter(Boolean);
 return allowed.includes(req.headers.get('origin') || '');
}
