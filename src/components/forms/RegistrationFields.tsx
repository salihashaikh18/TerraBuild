import type { ChangeEvent, ClipboardEvent, FormEvent } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { ROLES } from '@/constants/data';
import type { RegistrationFormValues } from '@/types/auth';
interface Props { form: UseFormReturn<RegistrationFormValues>; disabled: boolean; }
interface FieldConfig {
 key: 'name' | 'username' | 'email' | 'mobile' | 'password' | 'confirm';
 label: string;
 type: string;
 auto: string;
 inputMode?: 'text' | 'email' | 'numeric' | 'tel';
 minLength?: number;
 maxLength: number;
 pattern?: string;
 allowChar?: RegExp;
 sanitize?: (value: string) => string;
}
const fields: readonly FieldConfig[] = [
 { key: 'name', label: 'Full name', type: 'text', auto: 'name', maxLength: 100, pattern: '[A-Za-z ]+', allowChar: /^[A-Za-z ]+$/, sanitize: v => v.replace(/[^A-Za-z ]/g, '').slice(0, 100) },
 { key: 'username', label: 'Username', type: 'text', auto: 'username', minLength: 3, maxLength: 32, pattern: '[A-Za-z]+', allowChar: /^[A-Za-z]+$/, sanitize: v => v.replace(/[^A-Za-z]/g, '').slice(0, 32) },
 { key: 'email', label: 'Email address', type: 'email', auto: 'email', inputMode: 'email', maxLength: 254 },
 { key: 'mobile', label: 'Mobile number', type: 'tel', auto: 'tel', inputMode: 'numeric', minLength: 10, maxLength: 10, pattern: '[0-9]{10}', allowChar: /^[0-9]+$/, sanitize: v => v.replace(/[^0-9]/g, '').slice(0, 10) },
 { key: 'password', label: 'Password', type: 'password', auto: 'new-password', minLength: 8, maxLength: 8, pattern: '(?=.*[A-Za-z])(?=.*[0-9])[A-Za-z0-9]{8}', allowChar: /^[A-Za-z0-9]+$/, sanitize: v => v.replace(/[^A-Za-z0-9]/g, '').slice(0, 8) },
 { key: 'confirm', label: 'Confirm password', type: 'password', auto: 'new-password', minLength: 8, maxLength: 8, pattern: '(?=.*[A-Za-z])(?=.*[0-9])[A-Za-z0-9]{8}', allowChar: /^[A-Za-z0-9]+$/, sanitize: v => v.replace(/[^A-Za-z0-9]/g, '').slice(0, 8) },
];
export default function RegistrationFields({ form, disabled }: Props) {
 const handleChange = (field: FieldConfig, e: ChangeEvent<HTMLInputElement>) => {
  const raw = e.target.value;
  const cleaned = field.sanitize ? field.sanitize(raw) : raw;
  if (raw !== cleaned) {
   e.target.value = cleaned;
   const shouldValidate = form.formState.isSubmitted || form.getFieldState(field.key).isTouched || !!form.formState.errors[field.key];
   form.setValue(field.key, cleaned, { shouldValidate, shouldDirty: true });
  }
  if (field.key === 'password' && (form.formState.errors.confirm || form.getValues('confirm'))) {
   void form.trigger('confirm');
  }
 };
 const handleBeforeInput = (field: FieldConfig, e: FormEvent<HTMLInputElement>) => {
  const data = (e.nativeEvent as InputEvent).data;
  if (data && field.allowChar && !field.allowChar.test(data)) {
   e.preventDefault();
  }
 };
 const handlePaste = (field: FieldConfig, e: ClipboardEvent<HTMLInputElement>) => {
  const pasted = e.clipboardData.getData('text');
  if (!field.sanitize) {
   queueMicrotask(() => { void form.trigger(field.key); });
   return;
  }
  e.preventDefault();
  const input = e.currentTarget;
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? input.value.length;
  const next = input.value.slice(0, start) + pasted + input.value.slice(end);
  const cleaned = field.sanitize(next);
  input.value = cleaned;
  form.setValue(field.key, cleaned, { shouldValidate: true, shouldDirty: true, shouldTouch: true });
  if (field.key === 'password' && (form.formState.errors.confirm || form.getValues('confirm'))) {
   void form.trigger('confirm');
  }
 };
 return <fieldset disabled={disabled} className="space-y-4">
  {fields.map(f => <div key={f.key}><label htmlFor={f.key}>{f.label}</label><input id={f.key} type={f.type} inputMode={f.inputMode} autoComplete={f.auto} minLength={f.minLength} maxLength={f.maxLength} pattern={f.pattern} onBeforeInput={e => handleBeforeInput(f, e)} onPaste={e => handlePaste(f, e)} {...form.register(f.key, { onChange: (e: ChangeEvent<HTMLInputElement>) => handleChange(f, e) })}/>{form.formState.errors[f.key] && <p className="text-destructive text-sm mt-1">{form.formState.errors[f.key]?.message}</p>}</div>)}
  <p className="text-sm text-muted-foreground">Use exactly 8 characters combining letters and numbers (no special characters).</p>
  <div><label htmlFor="role">I am a</label><select id="role" {...form.register('role')}>{ROLES.slice(0, 6).map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></div>
  <label className="flex items-center gap-3 text-sm font-normal leading-6"><input type="checkbox" className="w-4 h-4 accent-primary" {...form.register('terms')}/>I accept the <Link to="/terms" className="text-primary underline">terms and privacy notice</Link>.</label>
  {form.formState.errors.terms && <p className="text-destructive text-sm">{form.formState.errors.terms.message}</p>}
 </fieldset>;
}
