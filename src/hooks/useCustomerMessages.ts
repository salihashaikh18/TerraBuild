import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '@/lib/api';
import { useSession } from '@/stores/SessionContext';
interface Message { id: string; message: string; created_at: string; }
interface ContactInput { name: string; email: string; message: string; }
export function useCustomerMessages() {
 const { session } = useSession();
 const client = useQueryClient();
 const key = ['customer-messages', session?.id];
 const query = useQuery({ queryKey: key, enabled: !!session && !session.demo, queryFn: async () => {
  const { data, error } = await supabase.from('terrabuild_contact_messages').select('id,message,created_at').eq('user_id', session!.id).order('created_at', { ascending: false }).limit(5);
  if (error) throw new Error('Unable to load your enquiries. Please retry.');
  return data as Message[];
 }, staleTime: 30_000 });
 const mutation = useMutation({ mutationFn: async (values: ContactInput) => {
  if (!session || session.demo) throw new Error('Log in with a verified customer account to send an enquiry.');
  const { error } = await supabase.from('terrabuild_contact_messages').insert({ ...values, email: session.email, user_id: session.id });
  if (error) throw new Error('Unable to save your enquiry. Check your connection and try again.');
 }, onSuccess: () => { void client.invalidateQueries({ queryKey: key }); toast.success('Your enquiry was saved securely. Email delivery is not configured.'); }, onError: (e: Error) => toast.error(e.message) });
 return { query, mutation };
}
