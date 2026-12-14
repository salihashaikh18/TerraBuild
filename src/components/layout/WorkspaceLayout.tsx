import { useState } from 'react';
import { Navigate, Outlet, useParams } from 'react-router-dom';
import { useSession } from '@/stores/SessionContext';
import WorkspaceSidebar from '@/components/layout/WorkspaceSidebar';
import WorkspaceHeader from '@/components/layout/WorkspaceHeader';
import LogoutDialog from '@/components/features/LogoutDialog';
import { ROLES } from '@/constants/data';
export default function WorkspaceLayout() {
 const { session, loading, recovery } = useSession();
 const { role } = useParams();
 const [menu, setMenu] = useState(false);
 const [logout, setLogout] = useState(false);
 if (loading) return <div className="min-h-screen flex items-center justify-center bg-sand" role="status">Verifying your secure session…</div>;
 if (!session) return <Navigate to={role === 'admin' ? '/admin-login' : '/login'} replace/>;
 if (recovery) return <Navigate to="/reset-password" replace/>;
 if (!ROLES.some(r => r.id === role) || session.role !== role) return <Navigate to={`/${session.role}/dashboard`} replace/>;
 if (session.demo && !import.meta.env.DEV) return <Navigate to="/login" replace/>;
 return <div className="min-h-screen bg-muted"><WorkspaceSidebar role={role!} open={menu} onClose={() => setMenu(false)} onLogout={() => setLogout(true)}/><WorkspaceHeader onMenu={() => setMenu(true)} onLogout={() => setLogout(true)}/><main className="lg:ml-64 pt-20 px-5 lg:px-8 pb-10"><div className="bg-sand border-b border-border text-muted-foreground text-sm leading-6 py-3 mb-7">Backend-verified account and role · Business-module records, charts and approvals remain illustrative samples, not live transactions.</div><Outlet/></main><LogoutDialog open={logout} onClose={() => setLogout(false)}/></div>;
}
