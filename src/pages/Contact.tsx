import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, LockKeyhole } from 'lucide-react';
import { useSession } from '@/stores/SessionContext';
import CustomerContactForm from '@/components/forms/CustomerContactForm';
import CustomerInfo from '@/components/features/CustomerInfo';
const DemoAccounts = import.meta.env.DEV ? lazy(() => import('@/components/features/DemoAccounts')) : null;
export default function Contact() {
 const { session, loading, recovery } = useSession();
 const authenticated = session && !recovery;
 return <div className="section grid lg:grid-cols-2 gap-12 lg:gap-16">
  <div><p className="eyebrow mb-4">Let's start a conversation</p><h1 className="section-title text-5xl">Your next chapter<br/>starts with a hello.</h1><p className="text-muted-foreground leading-8 mt-6 max-w-md">Have a property in mind, a development idea or an account question? Log in first to get information relevant to your role and send a private customer enquiry.</p>
   {authenticated ? <CustomerInfo/> : <div className="bg-sand p-6 rounded-xl mt-8 flex gap-4"><MessageSquare size={27} className="text-primary shrink-0"/><p className="text-sm text-muted-foreground leading-6">Your customer information and enquiries are only available after backend-verified login. We never show a public directory of customer accounts.</p></div>}
   {authenticated && DemoAccounts && <Suspense fallback={<p className="mt-6">Loading development tools…</p>}><DemoAccounts/></Suspense>}
  </div>
  {loading ? <div className="surface p-8" aria-live="polite">Verifying your session…</div> : authenticated && !session.demo ? <CustomerContactForm key={session.id}/> : <section className="surface p-8 h-fit"><LockKeyhole size={32} className="text-primary"/><h2 className="text-2xl font-semibold mt-5">{authenticated ? 'Demo data stays isolated' : 'Log in to contact TerraBuild'}</h2><p className="text-muted-foreground leading-7 mt-4">{authenticated ? 'Demo accounts cannot read or create real customer enquiries. Use a verified non-demo account for customer support.' : 'Use your registered email or username and password. After login, your account details and private enquiry form appear here.'}</p><Link to="/login" state={{returnTo:'/contact'}} className="primary-button mt-6">{authenticated ? 'Account login' : 'Log in'}</Link>{!authenticated && <p className="text-sm text-muted-foreground mt-5">New customer? <Link to="/register" className="text-primary font-semibold">Create an account</Link></p>}</section>}
 </div>;
}
