import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

export default function ResetRatingsButton() {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [token, setToken] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const resetAll = async () => {
    if (confirm !== 'RESET') {
      setMsg('Type RESET to confirm.');
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      const res = await axios.delete('/api/admin/reset-ratings', {
        headers: { 'x-admin-token': token }
      });
      setMsg(`Deleted ${res.data.deletedCount} rating(s).`);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['courses'] }),
        qc.invalidateQueries({ queryKey: ['courses','all'] }),
        qc.invalidateQueries({ queryKey: ['professors'] }),
      ]);
    } catch (e: any) {
      setMsg(e?.response?.data?.error || 'Reset failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button className="btn btn-error btn-sm" onClick={() => setOpen(true)}>
        Reset ratings
      </button>

      <div className={`modal ${open ? 'modal-open' : ''}`}>
        <div className="modal-box">
          <h3 className="font-bold text-lg">Reset ALL ratings</h3>
          <p className="py-2 text-sm text-base-content/70">
            This deletes all rating entries. Courses and professors remain.
          </p>

          <label className="label"><span className="label-text">Admin token</span></label>
          <input
            type="password"
            className="input input-bordered w-full"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Enter ADMIN_TOKEN"
          />

          <label className="label mt-2"><span className="label-text">Type RESET to confirm</span></label>
          <input
            className="input input-bordered w-full"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="RESET"
          />

          {msg ? <div className="mt-3 text-sm">{msg}</div> : null}

          <div className="modal-action">
            <button className="btn" onClick={() => setOpen(false)} disabled={busy}>Close</button>
            <button className="btn btn-error" onClick={resetAll} disabled={busy || !token}>
              {busy ? 'Resetting...' : 'Reset ALL'}
            </button>
          </div>
        </div>
        <div className="modal-backdrop" onClick={() => !busy && setOpen(false)} />
      </div>
    </>
  );
}