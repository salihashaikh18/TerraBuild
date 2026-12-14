import { useCallback, useEffect, useState } from 'react';
import { createCaptcha } from '@/lib/authGateway';
import type { CaptchaChallenge, CaptchaProof } from '@/types/auth';
export function useCaptcha() {
 const [challenge, setChallenge] = useState<CaptchaChallenge | null>(null);
 const [answer, setAnswer] = useState('');
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState('');
 const refresh = useCallback(async () => {
  setChallenge(null); setAnswer(''); setError(''); setLoading(true);
  await createCaptcha().then(setChallenge).catch((e: unknown) => setError(e instanceof Error ? e.message : 'Unable to load security code.'));
  setLoading(false);
 }, []);
 useEffect(() => { void refresh(); }, [refresh]);
 useEffect(() => {
  if (!challenge) return;
  const timer = setTimeout(() => void refresh(), Math.max(0, new Date(challenge.expiresAt).getTime() - Date.now()));
  return () => clearTimeout(timer);
 }, [challenge, refresh]);
 const proof: CaptchaProof = { id: challenge?.id || '', answer };
 const ready = !!challenge && /^\d{6}$/.test(answer.trim()) && new Date(challenge.expiresAt).getTime() > Date.now();
 return { challenge, answer, setAnswer, loading, error, refresh, proof, ready };
}
