import type { UseFormReturn } from 'react-hook-form';
import type { z } from 'zod';
import { Link } from 'react-router-dom';
import { registerSchema } from '@/lib/validations';
import { ROLES } from '@/constants/data';
interface Props { form: UseFormReturn<z.infer<typeof registerSchema>>; disabled: boolean; }
const fields = [
 { key: 'name', label: 'Full name', type: 'text', auto: 'name' },
 { key: 'username', label: 'Username', type: 'text', auto: 'username' },
 { key: 'email', label: 'Email address', type: 'email', auto: 'email' },
 { key: 'mobile', label: 'Mobile number', type: 'tel', auto: 'tel' },
 { key: 'password', label: 'Password', type: 'password', auto: 'new-password' },
 { key: 'confirm', label: 'Confirm password', type: 'password', auto: 'new-password' },
] as const;
export default function RegistrationFields({ form, disabled }: Props) {
 return <fieldset disabled={disabled} className="space-y-4">
  {fields.map(f => <div key={f.key}><label htmlFor={f.key}>{f.label}</label><input id={f.key} type={f.type} autoComplete={f.auto} {...form.register(f.key)}/>{form.formState.errors[f.key] && <p className="text-destructive text-sm mt-1">{form.formState.errors[f.key]?.message}</p>}</div>)}
  <p className="text-sm text-muted-foreground">Use at least eight characters with an uppercase letter and a number.</p>
  <div><label htmlFor="role">I am a</label><select id="role" {...form.register('role')}>{ROLES.slice(0, 6).map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
  <label className="flex items-center gap-3 text-sm font-normal leading-6"><input type="checkbox" className="w-4 h-4 accent-primary" {...form.register('terms')}/>I accept the <Link to="/terms" className="text-primary underline">terms and privacy notice</Link>.</label>
  {form.formState.errors.terms && <p className="text-destructive text-sm">{form.formState.errors.terms.message}</p>}
 </fieldset>;
}
