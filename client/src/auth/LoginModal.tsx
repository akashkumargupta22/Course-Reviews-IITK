import { useState } from 'react';
import api from '../api';
import { useQueryClient } from '@tanstack/react-query';

export default function LoginModal({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const qc = useQueryClient();
  const [step, setStep] = useState<'start'|'verify'>('start');
  const [email, setEmail] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const start = async () => {
    setBusy(true); setMsg(null);
    try {
      await api.post('/auth/start', { email, rollNo });
      setStep('verify');
      setMsg('OTP sent to your email.');
    } catch (e:any) {
      setMsg(e?.response?.data?.error || 'Failed to send OTP');
    } finally { setBusy(false); }
  };

  const verify = async () => {
    setBusy(true); setMsg(null);
    try {
      await api.post('/auth/verify', { email, code });
      setMsg('Signed in!');
      await qc.invalidateQueries({ queryKey: ['me'] });
      setOpen(false);
    } catch (e:any) {
      setMsg(e?.response?.data?.error || 'Failed to verify');
    } finally { setBusy(false); }
  };

  return (
    <div className={`modal ${open ? 'modal-open' : ''}`}>
      <div className="modal-box">
        <h3 className="font-bold text-lg">Sign in with IITK</h3>
        {step === 'start' ? (
          <>
            <label className="label"><span className="label-text">IITK Email</span></label>
            <input className="input input-bordered w-full" placeholder="you@iitk.ac.in" value={email} onChange={e=>setEmail(e.target.value)} />
            <label className="label mt-2"><span className="label-text">Roll Number</span></label>
            <input className="input input-bordered w-full" placeholder="Your roll no" value={rollNo} onChange={e=>setRollNo(e.target.value)} />
            {msg && <div className="mt-2 text-sm">{msg}</div>}
            <div className="modal-action">
              <button className="btn" onClick={()=>setOpen(false)} disabled={busy}>Close</button>
              <button className="btn btn-primary" onClick={start} disabled={busy || !email || !rollNo}>
                {busy ? 'Sending...' : 'Send code'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="text-sm mb-1">OTP sent to: {email}</div>
            <label className="label"><span className="label-text">Enter code</span></label>
            <input className="input input-bordered w-full" placeholder="6-digit code" value={code} onChange={e=>setCode(e.target.value)} />
            {msg && <div className="mt-2 text-sm">{msg}</div>}
            <div className="modal-action">
              <button className="btn" onClick={()=>setOpen(false)} disabled={busy}>Close</button>
              <button className="btn btn-primary" onClick={verify} disabled={busy || code.length < 4}>
                {busy ? 'Verifying...' : 'Verify & Sign in'}
              </button>
            </div>
          </>
        )}
      </div>
      <div className="modal-backdrop" onClick={() => !busy && setOpen(false)} />
    </div>
  );
}