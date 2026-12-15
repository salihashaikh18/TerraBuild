import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { loginSchema } from '@/lib/validations';
import { useSession } from '@/stores/SessionContext';
import { useCaptcha } from '@/hooks/useCaptcha';
import CaptchaField from '@/components/forms/CaptchaField';
import type { TerraRole } from '@/types/auth';
interface Props { role: TerraRole; name: string; onClose: () => void; }
export default function DemoLoginForm({ role, name, onClose }: Props) {
 const { signIn } = useSession();
 const captcha = useCaptcha();
 const navigate = useNavigate();
 const [show, setShow] = useState(false);
 const [error, setError] = useState('');
 const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });
 const submit = async (v: z.infer<typeof loginSchema>) => {
  setError('');
  if (!captcha.ready) { setError('Enter the current security code before logging in.'); return; }
  await signIn({ identifier: v.email, password: v.password, expectedRole: role, demoOnly: true, captcha: captcha.proof }).then(() => { toast.success('Authenticated isolated development account.'); onClose(); navigate(`/${role}/dashboard`); }).catch((e: unknown) => { const message = e instanceof Error ? e.message : 'Demo login failed.'; setError(message); toast.error(message); void captcha.refresh(); });
 };
 return <form onSubmit={handleSubmit(submit)} className="space-y-5">
  <p className="text-sm text-muted-foreground leading-6">Enter the privately provisioned {name.toLowerCase()} test account credentials. No account or password is provided publicly, and this is not a role-switching shortcut.</p>
  <div><label htmlFor="demo-identifier">Test email or username</label><input id="demo-identifier" autoComplete="username" disabled={isSubmitting} {...register('email')}/>{errors.email && <p className="text-destructive text-sm mt-2">{errors.email.message}</p>}</div>
  <div><label htmlFor="demo-password">Test account password</label><div className="relative"><input id="demo-password" type={show ? 'text' : 'password'} autoComplete="current-password" className="pr-12" disabled={isSubmitting} {...register('password')}/><button type="button" aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-1 top-1 p-3 text-muted-foreground" onClick={() => setShow(!show)}>{show ? <EyeOff size={19}/> : <Eye size={19}/>}</button></div>{errors.password && <p className="text-destructive text-sm mt-2">{errors.password.message}</p>}</div>
  <CaptchaField captcha={captcha} disabled={isSubmitting}/>
  {error && <p role="alert" className="rounded-lg bg-destructive/5 text-destructive p-3 text-sm flex gap-2 leading-6"><AlertCircle size={18} className="shrink-0 mt-1"/>{error}</p>}
  <button className="primary-button w-full" disabled={isSubmitting || !captcha.ready}>{isSubmitting ? 'Authenticating…' : 'Log in to test account'}</button>
 </form>;
}
