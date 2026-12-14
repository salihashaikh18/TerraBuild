import { lazy, Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import { useSession } from '@/stores/SessionContext';
const DemoAccounts = import.meta.env.DEV ? lazy(() => import('@/components/features/DemoAccounts')) : null;
export default function DevelopmentDemos() {
 const { session, loading, recovery } = useSession();
 if (!DemoAccounts) return <Navigate to="/" replace/>;
 if (loading) return <div className="section">Verifying your session…</div>;
 if (!session || recovery) return <Navigate to="/login" replace/>;
 return <div className="section max-w-4xl"><p className="eyebrow">Development environment</p><h1 className="section-title mt-4">Authenticated test access</h1><p className="text-muted-foreground mt-5 leading-7">This page is omitted from production routes. All eight workspaces require credentials and a backend-verified role.</p><Suspense fallback={<p>Loading development tools…</p>}><DemoAccounts/></Suspense></div>;
}
