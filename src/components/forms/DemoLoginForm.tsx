import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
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
 const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });
 const submit = async (v: z.infer<typeof loginSchema>) => {
  await signIn({ identifier: v.email, password: v.password, expectedRole: role, demoOnly: true, captcha: captcha.proof }).then(() => { toast.success('Authenticated isolated development account.'); onClose(); navigate(`/${role}/dashboard`); }).catch((e: unknown) => { toast.error(e instanceof Error ? e.message : 'Demo login failed.'); void captcha.refresh(); });
 };
 return <form onSubmit={handleSubmit(submit)} className="space-y-5">
  <p className="text-sm text-muted-foreground leading-6">Enter the privately provisioned {name.toLowerCase()} test account credentials. No account or password is provided publicly, and this is not a role-switching shortcut.</p>
  <div><label htmlFor="demo-identifier">Test email or username</label><input id="demo-identifier" autoComplete="username" {...register('email')}/>{errors.email && <p className="text-destructive text-sm mt-2">{errors.email.message}</p>}</div>
  <div><label htmlFor="demo-password">Test account password</label><input id="demo-password" type="password" autoComplete="current-password" {...register('password')}/>{errors.password && <p className="text-destructive text-sm mt-2">{errors.password.message}</p>}</div>
  <CaptchaField captcha={captcha} disabled={isSubmitting}/>
  <button className="primary-button w-full" disabled={isSubmitting || !captcha.ready}>{isSubmitting ? 'Authenticating…' : 'Log in to test account'}</button>
 </form>;
}
