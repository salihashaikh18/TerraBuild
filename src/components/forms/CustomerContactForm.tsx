import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowUpRight } from 'lucide-react';
import { contactSchema } from '@/lib/validations';
import { useSession } from '@/stores/SessionContext';
import { useCustomerMessages } from '@/hooks/useCustomerMessages';
export default function CustomerContactForm() {
 const { session } = useSession();
 const { query, mutation } = useCustomerMessages();
 const { register, handleSubmit, resetField, formState: { errors } } = useForm<z.infer<typeof contactSchema>>({ resolver: zodResolver(contactSchema), defaultValues: { name: session?.name || '', email: session?.email || '', message: '' } });
 return <section className="surface p-7">
  <form className="space-y-5" onSubmit={handleSubmit(v => mutation.mutate(v, { onSuccess: () => resetField('message') }))}>
   <h2 className="text-xl font-semibold">Customer enquiry</h2><p className="text-sm text-muted-foreground leading-6">Your enquiry is linked to your verified account and saved privately. Do not send passwords, bank details or identity documents.</p>
   {(['name', 'email'] as const).map(k => <div key={k}><label htmlFor={`contact-${k}`}>{k === 'name' ? 'Full name' : 'Account email address'}</label><input id={`contact-${k}`} type={k === 'email' ? 'email' : 'text'} readOnly={k === 'email'} {...register(k)}/>{errors[k] && <p className="text-destructive text-sm mt-2">{errors[k]?.message}</p>}</div>)}
   <div><label htmlFor="contact-message">How can TerraBuild help?</label><textarea rows={5} id="contact-message" {...register('message')} placeholder="Tell us about the property, project or account question."/>{errors.message && <p className="text-destructive text-sm mt-2">{errors.message.message}</p>}</div>
   <button className="primary-button w-full" disabled={mutation.isPending}>{mutation.isPending ? 'Saving enquiry…' : 'Submit private enquiry'}<ArrowUpRight size={17}/></button>
  </form>
  <div className="border-t border-border mt-8 pt-6"><h3 className="font-semibold">Your recent enquiries</h3>{query.isLoading && <p className="text-muted-foreground mt-3">Loading your enquiries…</p>}{query.error && <div role="alert" className="mt-3"><p className="text-destructive">{query.error.message}</p><button className="secondary-button mt-2" onClick={() => void query.refetch()}>Retry</button></div>}{query.data?.length === 0 && <p className="text-muted-foreground text-sm mt-3">No enquiries yet. Your first message will appear here.</p>}{query.data?.map(item => <article key={item.id} className="py-4 border-b border-border"><p className="text-sm whitespace-pre-wrap break-words">{item.message}</p><p className="text-xs text-muted-foreground mt-2">Received in TerraBuild · {new Date(item.created_at).toLocaleString()}</p></article>)}</div>
 </section>;
}
