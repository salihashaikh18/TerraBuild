import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, ArrowRight, AlertCircle, LockKeyhole } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import AuthLayout from '@/components/layout/AuthLayout';
import CaptchaField from '@/components/forms/CaptchaField';
import { loginSchema } from '@/lib/validations';
import { useSession } from '@/stores/SessionContext';
import { useCaptcha } from '@/hooks/useCaptcha';
export default function Login({ admin = false }: { admin?: boolean }) {
 const [show, setShow] = useState(false);
 const [error, setError] = useState('');
 const navigate = useNavigate();
 const location = useLocation();
 const returnToContact = !admin && (location.state as { returnTo?: string } | null)?.returnTo === '/contact';
 const { session, loading, recovery, signIn } = useSession();
 const captcha = useCaptcha();
 const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema), defaultValues: { remember: false } });
 useEffect(() => { if (!loading && session && !recovery && (!admin || session.role === 'admin')) navigate(returnToContact ? '/contact' : `/${session.role}/dashboard`, { replace: true }); }, [session, loading, recovery, admin, returnToContact, navigate]);
 const submit = async (values: z.infer<typeof loginSchema>) => {
  setError('');
  if (!captcha.ready) { setError('Enter the current security code before logging in.'); return; }
  await signIn({ identifier: values.email, password: values.password, remember: values.remember, captcha: captcha.proof, expectedRole: admin ? 'admin' : undefined }).then(account => {
   toast.success('You are securely logged in.'); navigate(returnToContact ? '/contact' : `/${account.role}/dashboard`, { replace: true });
  }).catch((e: unknown) => { const message = e instanceof Error ? e.message : 'Unable to log in. Please try again.'; setError(message); toast.error(message); void captcha.refresh(); });
 };
 return <AuthLayout admin={admin}>
  <div className="mb-6">{admin && <span className="eyebrow flex gap-2 items-center mb-4"><LockKeyhole size={16}/>Authorized administrators only</span>}<h1 className="text-3xl font-semibold">{admin ? 'Administrator login' : 'Welcome back'}</h1><p className="mt-3 text-muted-foreground">{admin ? 'Secure access to platform governance.' : 'Log in with your account credentials. Your stored role opens the right workspace.'}</p></div>
  {admin && session && session.role !== 'admin' && <p className="bg-sand p-4 rounded-lg text-sm mb-5">Your current account is not an administrator. Administrator credentials are required.</p>}
  <form onSubmit={handleSubmit(submit)} className="space-y-5">
   <div><label htmlFor="email">Email address or username</label><input id="email" type="text" autoComplete="username" placeholder="you@example.com or your username" disabled={isSubmitting} {...register('email')}/>{errors.email && <p className="text-destructive text-sm mt-2">{errors.email.message}</p>}</div>
   <div><label htmlFor="password">Password</label><div className="relative"><input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" className="pr-12" disabled={isSubmitting} {...register('password')}/><button type="button" aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1 top-1 p-3 text-muted-foreground" onClick={() => setShow(!show)}>{show ? <EyeOff size={19}/> : <Eye size={19}/>}</button></div>{errors.password && <p className="text-destructive text-sm mt-2">{errors.password.message}</p>}</div>
   <div className="flex items-center justify-between gap-3"><label className="flex items-center gap-2 text-sm font-normal mb-0 min-h-11"><input type="checkbox" className="w-4 h-4 accent-primary" disabled={isSubmitting} {...register('remember')}/>Remember me</label><Link to="/forgot-password" className="text-sm text-primary font-medium min-h-11 flex items-center">Forgot password?</Link></div>
   <CaptchaField captcha={captcha} disabled={isSubmitting}/>
   {error && <p role="alert" className="rounded-lg bg-destructive/5 text-destructive p-3 text-sm flex gap-2 leading-6"><AlertCircle size={18} className="shrink-0 mt-1"/>{error}</p>}
   <Button className="w-full h-12 rounded-lg text-sm" disabled={isSubmitting || loading || !captcha.ready}>{isSubmitting ? 'Authenticating…' : admin ? 'Log in as administrator' : 'Log in'}<ArrowRight size={17}/></Button>
  </form>
  {!admin && <p className="text-sm text-muted-foreground text-center mt-5">New to TerraBuild? <Link to="/register" className="text-primary font-semibold">Create an account</Link></p>}
  {admin && <p className="mt-6 p-4 bg-sand rounded-xl text-sm leading-6 text-muted-foreground">Administrator accounts are provisioned by authorized operators. Public admin registration and demo credentials are unavailable.</p>}
  <p className="text-xs text-muted-foreground text-center mt-6 flex gap-2 justify-center"><LockKeyhole size={14}/>Encrypted transport · Passwords managed by OnSpace Cloud Auth</p>
 </AuthLayout>;
}
