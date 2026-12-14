import { useState } from 'react';
import { FlaskConical, LockKeyhole, ArrowUpRight } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ROLES } from '@/constants/data';
import { useSession } from '@/stores/SessionContext';
import DemoLoginForm from '@/components/forms/DemoLoginForm';
import type { TerraRole } from '@/types/auth';
export default function DemoAccounts() {
 const { session } = useSession();
 const [selected, setSelected] = useState<(typeof ROLES)[number] | null>(null);
 if (!import.meta.env.DEV || !session) return null;
 return <section className="rounded-xl bg-sand border border-border p-5 mt-7">
  <h2 className="font-semibold text-lg flex items-center gap-2"><FlaskConical size={20} className="text-primary"/>Explore Demo Accounts</h2>
  <p className="text-sm text-muted-foreground leading-6 mt-2">Development-only tools, available after valid login. Each role requires a real isolated test account and its own password. No accounts are automatically seeded.</p>
  <div className="grid grid-cols-2 gap-3 mt-4">{ROLES.map(role => <button key={role.id} onClick={() => setSelected(role)} className="secondary-button text-left justify-between px-3"><span>{role.name}</span><ArrowUpRight size={16} className="shrink-0"/></button>)}</div>
  <p className="text-xs text-muted-foreground leading-5 mt-4 flex gap-2"><LockKeyhole size={16} className="shrink-0"/>Operators must configure isolated accounts and the backend development-origin allowlist before using this panel.</p>
  <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>{selected?.name} development login</DialogTitle><DialogDescription>Authenticated test credentials only. Production accounts are not demo accounts.</DialogDescription></DialogHeader>{selected && <DemoLoginForm key={selected.id} role={selected.id as TerraRole} name={selected.name} onClose={() => setSelected(null)}/>}</DialogContent></Dialog>
 </section>;
}
