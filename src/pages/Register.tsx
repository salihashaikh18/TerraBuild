import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import AuthLayout from '@/components/layout/AuthLayout';
import CaptchaField from '@/components/forms/CaptchaField';
import RegistrationFields from '@/components/forms/RegistrationFields';
import { registerSchema } from '@/lib/validations';
import { completeRegistration } from '@/lib/auth';
import { sendRegistrationOtp } from '@/lib/authGateway';
import { useCaptcha } from '@/hooks/useCaptcha';
import { useSession } from '@/stores/SessionContext';
import type { RegistrationFormValues } from '@/types/auth';
interface OtpFormValues { token: string; }
const otpSchema = z.object({ token: z.string().regex(/^\d{4}$/, 'Enter the four-digit email verification code') });
export default function Register() {
 const navigate = useNavigate();
 const { session, loading } = useSession();
 const captcha = useCaptcha();
 const [pending, setPending] = useState<RegistrationFormValues | null>(null);
 const form = useForm<RegistrationFormValues>({
  resolver: zodResolver(registerSchema),
  mode: 'onTouched',
  reValidateMode: 'onChange',
  defaultValues: { name: '', username: '', email: '', mobile: '', password: '', confirm: '', role: 'buyer', terms: false },
 });
 const otp = useForm<OtpFormValues>({ resolver: zodResolver(otpSchema), defaultValues: { token: '' } });
 useEffect(() => { if (!loading && session) navigate(`/${session.role}/dashboard`, { replace: true }); }, [loading, session, navigate]);
 const report = (e: unknown) => toast.error(e instanceof Error ? e.message : 'Unable to complete registration.');
 const submit = async (values: RegistrationFormValues) => {
  if (!captcha.ready) { toast.error('Complete the security check first.'); return; }
  await sendRegistrationOtp(values, captcha.proof).then(() => { setPending(values); toast.success('Check your email for the four-digit verification code.'); }).catch(e => { report(e); void captcha.refresh(); });
 };
 const verify = async ({ token }: OtpFormValues) => {
  if (!pending) return;
  await completeRegistration(pending, token, pending.password).then(() => {
   form.reset(); setPending(null); toast.success('Account created and email verified. Log in with your email or username.'); navigate('/login', { replace: true });
  }).catch(report);
 };
 return <AuthLayout><h1 className="text-3xl font-semibold">Start your next chapter</h1><p className="text-muted-foreground mt-3 mb-6">Create a verified TerraBuild account with a secure password.</p>
  {pending ? <form onSubmit={otp.handleSubmit(verify)} className="space-y-5"><p className="bg-sand p-4 rounded-lg text-sm leading-6">We requested a code for <strong>{pending.email}</strong>. Verification is required before account setup is completed.</p><div><label htmlFor="registration-token">Email verification code</label><input id="registration-token" inputMode="numeric" maxLength={4} autoComplete="one-time-code" {...otp.register('token')}/>{otp.formState.errors.token && <p className="text-destructive text-sm mt-2">{otp.formState.errors.token.message}</p>}</div><button className="primary-button w-full" disabled={otp.formState.isSubmitting}>{otp.formState.isSubmitting ? 'Verifying…' : 'Verify and create account'}</button><button type="button" className="secondary-button w-full" disabled={otp.formState.isSubmitting} onClick={() => { setPending(null); void captcha.refresh(); }}>Change details or request a new code</button></form> : <form onSubmit={form.handleSubmit(submit)} noValidate className="space-y-5"><RegistrationFields form={form} disabled={form.formState.isSubmitting}/><CaptchaField captcha={captcha} disabled={form.formState.isSubmitting}/><button className="primary-button w-full" disabled={form.formState.isSubmitting || !captcha.ready}>{form.formState.isSubmitting ? 'Requesting code…' : 'Verify email and register'}</button></form>}
  <p className="text-center text-sm text-muted-foreground mt-6">Already have an account? <Link to="/login" className="text-primary font-semibold">Log in</Link></p><p className="text-xs text-muted-foreground mt-5 leading-6">Legal advisors require invitation or administrator approval. Administrator accounts cannot register publicly. Passwords are never saved by this form.</p>
 </AuthLayout>;
}
