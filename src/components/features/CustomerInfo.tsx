import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowUpRight } from 'lucide-react';
import { useSession } from '@/stores/SessionContext';
import { ROLES, slug } from '@/constants/data';
export default function CustomerInfo() {
 const { session } = useSession();
 if (!session) return null;
 const role = ROLES.find(r => r.id === session.role)!;
 return <section className="rounded-xl bg-sand border border-border p-6 mt-8">
  <p className="eyebrow flex gap-2 items-center"><ShieldCheck size={18}/>Authenticated customer information</p>
  <h2 className="text-xl font-semibold mt-4">Hello, {session.name}</h2><p className="text-sm text-muted-foreground mt-2">{role.name} · {session.email}</p>
  <p className="text-sm leading-6 text-muted-foreground mt-4">Use your {role.name.toLowerCase()} workspace for {role.nav.slice(0, 3).map(n => n.toLowerCase()).join(', ')}. Contact enquiries are saved privately; an email notification service is not connected.</p>
  <div className="flex flex-wrap gap-3 mt-5"><Link to={`/${session.role}/dashboard`} className="secondary-button">Open my workspace <ArrowUpRight size={16}/></Link><Link to={`/${session.role}/${slug(role.nav[0])}`} className="text-primary font-semibold text-sm inline-flex items-center min-h-11">View {role.nav[0].toLowerCase()}</Link></div>
 </section>;
}
