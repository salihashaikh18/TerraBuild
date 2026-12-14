import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import AuthLayout from '@/components/layout/AuthLayout';
import CaptchaField from '@/components/forms/CaptchaField';
import PasswordUpdateForm from '@/components/forms/PasswordUpdateForm';
import { emailSchema } from '@/lib/validations';
import { sendRecoveryOtp } from '@/lib/authGateway';
import { useCaptcha } from '@/hooks/useCaptcha';
import { useSession } from '@/stores/SessionContext';
export default function Password({ reset = false, change = false }: { reset?: boolean; change?: boolean }) {
 const email = useForm<z.infer<typeof emailSchema>>({ resolver: zodResolver(emailSchema) });
 const captcha = useCaptcha();
 const { session, loading, recovery } = useSession();
 const navigate = useNavigate();
 const location = useLocation();
 const state = location.state as { email?: string } | null;
 if (change && loading) return <div className="section">Verifying your session…</div>;
 if (change && (!session || recovery)) return <Navigate to="/login" replace/>;
 const submit = async (v: z.infer<typeof emailSchema>) => {
  if (!captcha.ready) { toast.error('Complete the security check first.'); return; }
  await sendRecoveryOtp(v.email, captcha.proof).then(() => { toast.info('If an account exists, a recovery email has been requested.'); navigate('/reset-password', { state: { email: v.email } }); }).catch((e: unknown) => { toast.error(e instanceof Error ? e.message : 'Unable to request recovery.'); void captcha.refresh(); });
 };
 return <AuthLayout><h1 className="text-3xl font-semibold">{change ? 'Change password' : reset ? 'Reset password' : 'Forgot your password?'}</h1><p className="text-muted-foreground leading-7 my-5">{change ? 'Confirm your current password, then choose a new one. Other sessions will be signed out.' : reset ? 'Use the four-digit recovery code from your email and choose a strong password.' : 'Enter your registered email. Recovery messages do not reveal whether an account exists.'}</p>
  {reset || change ? <PasswordUpdateForm change={change} email={state?.email || ''}/> : <form onSubmit={email.handleSubmit(submit)} className="space-y-5"><div><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" {...email.register('email')}/>{email.formState.errors.email && <p className="text-destructive text-sm mt-2">{email.formState.errors.email.message}</p>}</div><CaptchaField captcha={captcha} disabled={email.formState.isSubmitting}/><button disabled={email.formState.isSubmitting || !captcha.ready} className="primary-button w-full">{email.formState.isSubmitting ? 'Requesting…' : 'Request recovery email'}</button></form>}
  <Link to="/login" className="block text-primary text-sm font-semibold text-center py-4 mt-4">Back to login</Link>
 </AuthLayout>;
}
