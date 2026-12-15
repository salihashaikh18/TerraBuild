import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import CaptchaField from '@/components/forms/CaptchaField';
import { useCaptcha } from '@/hooks/useCaptcha';
import { useSession } from '@/stores/SessionContext';
import { recoverPassword, updateAuthenticatedPassword } from '@/lib/auth';
const schema = z.object({ email: z.string().email('Enter a valid email address'), token: z.string().optional(), current: z.string().optional(), password: z.string().min(8, 'Use at least eight characters').max(128).regex(/[A-Z]/, 'Include an uppercase letter').regex(/[0-9]/, 'Include a number'), confirm: z.string() }).refine(v => v.password === v.confirm, { message: 'Passwords do not match', path: ['confirm'] });
interface Props { change: boolean; email: string; }
export default function PasswordUpdateForm({ change, email }: Props) {
 const { session, signIn, logout } = useSession();
 const captcha = useCaptcha();
 const navigate = useNavigate();
 const [showCurrent, setShowCurrent] = useState(false);
 const [showNew, setShowNew] = useState(false);
 const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { email: session?.email || email } });
 const submit = async (v: z.infer<typeof schema>) => {
  if (change && !v.current) { setError('current', { message: 'Enter your current password' }); return; }
  if (change && !captcha.ready) { toast.error('Enter the current security code.'); return; }
  if (!change && !/^\d{4}$/.test(v.token || '')) { setError('token', { message: 'Enter the four-digit code from your recovery email' }); return; }
  const task = change ? signIn({ identifier: session!.email, password: v.current!, captcha: captcha.proof, expectedRole: session!.role, demoOnly: session?.demo || undefined }).then(async () => {
   await updateAuthenticatedPassword(v.password);
   await logout();
  }) : recoverPassword(v.email, v.token!, v.password);
  await task.then(() => { toast.success('Password updated. Log in again with your new password.'); navigate('/login', { replace: true }); }).catch((e: unknown) => { toast.error(e instanceof Error ? e.message : 'Unable to update password.'); if (change) void captcha.refresh(); });
 };
 return <form onSubmit={handleSubmit(submit)} className="space-y-5">
  {!change && <><div><label htmlFor="recovery-email">Email address</label><input id="recovery-email" type="email" autoComplete="email" {...register('email')}/>{errors.email && <p className="text-destructive text-sm mt-2">{errors.email.message}</p>}</div><div><label htmlFor="recovery-code">Recovery code</label><input id="recovery-code" inputMode="numeric" maxLength={4} autoComplete="one-time-code" {...register('token')}/>{errors.token && <p className="text-destructive text-sm mt-2">{errors.token.message}</p>}</div></>}
  {change && <div><label htmlFor="current-password">Current password</label><div className="relative"><input id="current-password" type={showCurrent ? 'text' : 'password'} autoComplete="current-password" className="pr-12" {...register('current')}/><button type="button" aria-label={showCurrent ? 'Hide current password' : 'Show current password'} className="absolute right-1 top-1 p-3 text-muted-foreground" onClick={() => setShowCurrent(!showCurrent)}>{showCurrent ? <EyeOff size={19}/> : <Eye size={19}/>}</button></div>{errors.current && <p className="text-destructive text-sm mt-2">{errors.current.message}</p>}</div>}
  {(['password', 'confirm'] as const).map(k => <div key={k}><label htmlFor={k}>{k === 'password' ? 'New password' : 'Confirm new password'}</label><div className="relative"><input id={k} type={showNew ? 'text' : 'password'} autoComplete="new-password" className="pr-12" {...register(k)}/>{k === 'password' && <button type="button" aria-label={showNew ? 'Hide new password' : 'Show new password'} className="absolute right-1 top-1 p-3 text-muted-foreground" onClick={() => setShowNew(!showNew)}>{showNew ? <EyeOff size={19}/> : <Eye size={19}/>}</button>}</div>{errors[k] && <p className="text-destructive text-sm mt-2">{errors[k]?.message}</p>}</div>)}
  {change && <CaptchaField captcha={captcha} disabled={isSubmitting}/>}
  <button disabled={isSubmitting || (change && !captcha.ready)} className="primary-button w-full">{isSubmitting ? 'Updating…' : 'Update password'}</button>
 </form>;
}
