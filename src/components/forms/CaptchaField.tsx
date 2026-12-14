import { RefreshCw, ShieldCheck, AlertCircle } from 'lucide-react';
import type { useCaptcha } from '@/hooks/useCaptcha';
interface Props { captcha: ReturnType<typeof useCaptcha>; disabled?: boolean; }
export default function CaptchaField({ captcha, disabled = false }: Props) {
 return <fieldset className="rounded-xl border border-border bg-sand/50 p-4" disabled={disabled}>
  <legend className="px-2 text-sm font-semibold"><ShieldCheck size={16} className="inline mr-2 text-primary"/>Security check</legend>
  <div className="flex gap-3 items-center mb-3">
   {captcha.challenge ? <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(captcha.challenge.image)}`} alt="Security code: enter the six digits shown" className="h-[68px] w-56 max-w-[calc(100%-52px)]"/> : <p className="flex-1 text-sm text-muted-foreground" aria-live="polite">{captcha.loading ? 'Loading security code…' : 'Security code unavailable'}</p>}
   <button type="button" aria-label="Refresh security code" disabled={captcha.loading || disabled} onClick={() => void captcha.refresh()} className="secondary-button px-3 shrink-0"><RefreshCw size={18}/></button>
  </div>
  <label htmlFor="captcha-answer">Enter the security code</label>
  <input id="captcha-answer" inputMode="numeric" autoComplete="off" maxLength={6} value={captcha.answer} onChange={e => captcha.setAnswer(e.target.value.toUpperCase())} placeholder="Six digits" aria-describedby="captcha-help"/>
  <p id="captcha-help" className="text-xs text-muted-foreground mt-2 leading-5">Code expires after five minutes and can be used once. Refresh for a clearer code.</p>
  {captcha.error && <p role="alert" className="text-sm text-destructive mt-3 flex gap-2"><AlertCircle size={18}/>{captcha.error}</p>}
 </fieldset>;
}
