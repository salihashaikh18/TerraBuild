import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { UserRound, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/stores/SessionContext';
import { saveProfile } from '@/lib/auth';
import { ROLES } from '@/constants/data';
const schema = z.object({ name: z.string().min(2, 'Enter your full name').max(100), mobile: z.string().regex(/^\+?[0-9\s-]{10,15}$/, 'Enter a valid mobile number'), city: z.string().min(2, 'Enter your city').max(100) });
export default function Profile() {
 const { session, refresh } = useSession();
 const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { name: session?.name, mobile: session?.mobile, city: session?.city } });
 const submit = async (v: z.infer<typeof schema>) => {
  await saveProfile(v.name, v.mobile, v.city).then(async () => { await refresh(); toast.success('Your profile was saved securely.'); }).catch((e: unknown) => toast.error(e instanceof Error ? e.message : 'Unable to save profile.'));
 };
 return <><h1 className="text-3xl font-semibold">My profile</h1><p className="text-muted-foreground text-sm mt-3 mb-7">Manage your account details. Your role can only be assigned by an authorized operator.</p><div className="grid lg:grid-cols-[.8fr_1.2fr] gap-6"><section className="surface p-8 text-center h-fit"><span className="inline-flex bg-sand p-6 rounded-full text-primary"><UserRound size={40}/></span><h2 className="font-semibold text-xl mt-5">{session?.name}</h2><p className="text-sm text-muted-foreground mt-3 break-all">{session?.email}</p><p className="text-sm text-muted-foreground mt-2">Username: {session?.username}</p><span className="inline-flex items-center gap-2 text-sm mt-5 text-primary bg-primary/10 rounded-full px-3 py-2"><ShieldCheck size={16}/>Email verified · {ROLES.find(r => r.id === session?.role)?.name}</span><Link to="/change-password" className="secondary-button mt-8 w-full">Change password</Link></section><form className="surface p-7 space-y-5" onSubmit={handleSubmit(submit)}><h2 className="font-semibold text-xl">Profile information</h2>{(['name', 'mobile', 'city'] as const).map(k => <div key={k}><label htmlFor={k}>{k === 'name' ? 'Full name' : k === 'mobile' ? 'Mobile number' : 'City'}</label><input id={k} type={k === 'mobile' ? 'tel' : 'text'} {...register(k)}/>{errors[k] && <p className="text-destructive text-sm mt-2">{errors[k]?.message}</p>}</div>)}<button className="primary-button" disabled={isSubmitting || session?.demo}>{isSubmitting ? 'Saving…' : 'Save profile'}</button><p className="text-xs text-muted-foreground leading-6">Role, username and authentication email cannot be changed here. Isolated demo accounts cannot modify production profile data.</p></form></div></>;
}
