import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useSession } from '@/stores/SessionContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
interface Props { open: boolean; onClose: () => void; }
export default function LogoutDialog({ open, onClose }: Props) {
 const { logout } = useSession();
 const [busy, setBusy] = useState(false);
 const navigate = useNavigate();
 const confirm = async () => {
  setBusy(true);
  await logout().then(() => { onClose(); toast.success('Logged out. Refresh sessions have been revoked.'); navigate('/login', { replace: true }); }).catch((e: unknown) => toast.error(e instanceof Error ? e.message : 'Unable to log out. Please try again.'));
  setBusy(false);
 };
 return <Dialog open={open} onOpenChange={value => { if (!value && !busy) onClose(); }}><DialogContent><DialogHeader><DialogTitle>Log out of TerraBuild?</DialogTitle><DialogDescription>This revokes your account’s refresh sessions and removes this browser’s session. You will need your credentials to return.</DialogDescription></DialogHeader><DialogFooter><button onClick={onClose} className="secondary-button" disabled={busy}>Stay logged in</button><button className="primary-button" disabled={busy} onClick={() => void confirm()}>{busy ? 'Logging out…' : 'Log out'}</button></DialogFooter></DialogContent></Dialog>;
}
