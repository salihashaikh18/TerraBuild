import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { admin, authClient, developmentOrigin, makeCaptcha, rateLimit, sessionId, verifyCaptcha } from '../_shared/security.ts';
const publicRoles = ['owner', 'developer', 'buyer', 'investor', 'broker', 'contractor'];
const invalidLogin = 'Email/username or password is incorrect, or the account is unavailable.';
Deno.serve(async (req: Request) => {
 if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
 if (req.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405);
 try {
  if (Number(req.headers.get('content-length') || '0') > 12_000) return jsonResponse({ error: 'Request too large.' }, 413);
  const text = await req.text();
  if (text.length > 12_000) return jsonResponse({ error: 'Request too large.' }, 413);
  const body = JSON.parse(text) as Record<string, unknown>;
  const action = String(body.action || '');
  if (!['challenge', 'login', 'register', 'recover'].includes(action)) return jsonResponse({ error: 'Invalid request.' }, 400);
  const identity = String(body.identifier || body.email || '').trim().toLowerCase();
  if (!(await rateLimit(req, identity, action))) return jsonResponse({ error: 'Too many attempts. Please wait 15 minutes before trying again.' }, 429);
  if (action === 'challenge') return jsonResponse(await makeCaptcha());
  if (!(await verifyCaptcha(body.captcha))) return jsonResponse({ error: 'Security code is incorrect, expired or already used. Refresh it and try again.' }, 400);
  if (action === 'login') {
   if (!identity || identity.length > 254 || typeof body.password !== 'string' || body.password.length < 1 || body.password.length > 128) return jsonResponse({ error: invalidLogin }, 400);
   if (body.demoOnly) {
    if (!developmentOrigin(req)) return jsonResponse({ error: 'Demo access is disabled for this environment.' }, 403);
    const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') || '';
    const { data: actor, error: actorError } = await admin.auth.getUser(token);
    if (actorError || !actor.user) return jsonResponse({ error: 'Log in to your account before exploring development accounts.' }, 401);
    const actorSession = sessionId(token);
    const { data: grant, error: grantError } = await admin.from('terrabuild_login_sessions').select('session_id').eq('user_id', actor.user.id).eq('session_id', actorSession).maybeSingle();
    const { data: revoked, error: revokeError } = await admin.from('terrabuild_revoked_sessions').select('session_id').eq('session_id', actorSession).maybeSingle();
    const { data: actorAccount, error: actorRoleError } = await admin.from('terrabuild_accounts').select('active').eq('user_id', actor.user.id).maybeSingle();
    if (grantError || revokeError || actorRoleError) throw new Error('Unable to verify the current account.');
    if (!grant || revoked || !actorAccount?.active) return jsonResponse({ error: 'A current, authorized password login is required.' }, 403);
   }
   let email = identity;
   if (!identity.includes('@')) {
    const { data, error } = await admin.from('terrabuild_accounts').select('user_id').eq('username', identity).maybeSingle();
    if (error) throw new Error('Unable to check account.');
    const lookup = data ? await admin.auth.admin.getUserById(data.user_id) : null;
    if (lookup?.error) throw new Error('Unable to check account.');
    email = lookup?.data?.user?.email || 'unavailable-account@terrabuild.invalid';
   }
   const client = authClient();
   const { data, error } = await client.auth.signInWithPassword({ email, password: body.password });
   if (error || !data.session || !data.user.email_confirmed_at) return jsonResponse({ error: invalidLogin }, 401);
   const { data: account, error: roleError } = await admin.from('terrabuild_accounts').select('role,active,is_demo').eq('user_id', data.user.id).maybeSingle();
   if (roleError) throw new Error('Unable to verify role.');
   if (!account?.active || (account.is_demo && !developmentOrigin(req)) || (body.demoOnly && !account.is_demo) || (body.expectedRole && body.expectedRole !== account.role)) {
    await client.auth.signOut({ scope: 'global' });
    return jsonResponse({ error: 'This account is not authorized for the requested workspace. Demo access is disabled in production.' }, 403);
   }
   const { error: sessionError } = await admin.from('terrabuild_login_sessions').insert({ session_id: sessionId(data.session.access_token), user_id: data.user.id, is_development: account.is_demo && developmentOrigin(req) });
   if (sessionError) { await client.auth.signOut({ scope: 'local' }); throw new Error('Unable to authorize this password session.'); }
   console.log('TerraBuild CAPTCHA-verified password session authorized.');
   return jsonResponse({ session: data.session });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity) || identity.length > 254) return jsonResponse({ error: 'Enter a valid email address.' }, 400);
  if (action === 'register') {
   const name = String(body.name || '').trim();
   const username = String(body.username || '').trim().toLowerCase();
   const mobile = String(body.mobile || '');
   const password = typeof body.password === 'string' ? body.password : '';
   const confirm = typeof body.confirm === 'string' ? body.confirm : password;
   const validName = name.length >= 2 && name.length <= 100 && /^[A-Za-z]+(?: +[A-Za-z]+)*$/.test(name);
   const validUsername = /^[a-z]{3,32}$/.test(username);
   const validMobile = /^[0-9]{10}$/.test(mobile);
   const validPassword = /^(?=.*[A-Za-z])(?=.*[0-9])[A-Za-z0-9]{8}$/.test(password) && password === confirm;
   if (!publicRoles.includes(String(body.role)) || !validName || !validUsername || !validMobile || !validPassword) return jsonResponse({ error: 'Check your registration details. Admin and legal accounts require authorization.' }, 400);
   const { data: usernames, error: uError } = await admin.from('terrabuild_accounts').select('user_id').eq('username', username).limit(1);
   const { data: mobiles, error: mError } = await admin.from('terrabuild_accounts').select('user_id').eq('mobile', mobile).limit(1);
   const { data: emails, error: eError } = await admin.from('user_profiles').select('id').eq('email', identity).limit(1);
   if (uError || mError || eError) throw new Error('Unable to validate registration.');
   const matchedUser = emails?.[0]?.id;
   const { data: existingAccount, error: existingError } = matchedUser ? await admin.from('terrabuild_accounts').select('user_id').eq('user_id', matchedUser).maybeSingle() : { data: null, error: null };
   if (existingError) throw new Error('Unable to validate registration.');
   if (usernames?.length || mobiles?.length || existingAccount) return jsonResponse({ error: 'Registration details are already in use. Log in or use account recovery.' }, 409);
   const { error } = await authClient().auth.signInWithOtp({ email: identity, options: { shouldCreateUser: true } });
   if (error) { console.error('Registration OTP failed:', error.status); return jsonResponse({ error: 'Unable to send the verification email. Check email configuration or try again later.' }, 400); }
   return jsonResponse({ ok: true });
  }
  const { error } = await authClient().auth.resetPasswordForEmail(identity);
  if (error) console.error('Recovery email not sent:', error.status);
  // Do not reveal whether a customer email exists.
  return jsonResponse({ ok: true });
 } catch (error) {
  console.error('TerraBuild authentication gateway failed:', error instanceof Error ? error.name : 'unknown');
  return jsonResponse({ error: 'Authentication service unavailable. Please refresh and try again.' }, 500);
 }
});
