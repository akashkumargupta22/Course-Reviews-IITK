import { useState } from 'react';
import axios from 'axios';
import { useQuery, useQueryClient } from '@tanstack/react-query';

type Stats = { courses: number; professors: number; ratings: number };

export default function Admin() {
  const qc = useQueryClient();
  const [token, setToken] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const { data: stats, refetch } = useQuery({
    queryKey: ['admin','stats', token] as const,
    queryFn: async (): Promise<Stats> => {
      const res = await axios.get<Stats>('/api/admin/stats', { headers: { 'x-admin-token': token } });
      return res.data;
    },
    enabled: false, // fetch on button click
  });

  const doReset = async () => {
    if (confirm !== 'RESET') {
      setMessage('Type RESET in the box to confirm.');
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const res = await axios.delete('/api/admin/reset-ratings', {
        headers: { 'x-admin-token': token },
      });
      setMessage(`Done. Deleted ${res.data.deletedCount} rating(s).`);
      // refresh caches
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['courses'] }),
        qc.invalidateQueries({ queryKey: ['courses','all'] }),
        qc.invalidateQueries({ queryKey: ['professors'] }),
      ]);
      // refresh stats
      await refetch();
    } catch (e:any) {
      setMessage(e?.response?.data?.error || 'Reset failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card bg-base-100 shadow border border-base-300">
        <div className="card-body">
          <h1 className="card-title text-2xl">Admin</h1>

          <div className="form-control">
            <label className="label"><span className="label-text">Admin Token</span></label>
            <input
              className="input input-bordered"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Enter ADMIN_TOKEN"
            />
          </div>

          <div className="flex gap-2">
            <button className="btn btn-outline" onClick={() => refetch()} disabled={!token}>
              Load stats
            </button>
          </div>

          {stats ? (
            <div className="stats bg-base-200 mt-3">
              <div className="stat">
                <div className="stat-title">Courses</div>
                <div className="stat-value text-primary">{stats.courses}</div>
              </div>
              <div className="stat">
                <div className="stat-title">Professors</div>
                <div className="stat-value text-secondary">{stats.professors}</div>
              </div>
              <div className="stat">
                <div className="stat-title">Ratings</div>
                <div className="stat-value">{stats.ratings}</div>
              </div>
            </div>
          ) : null}

          <div className="divider" />

          <div className="alert alert-warning">
            <span>This will delete ALL ratings and reset averages to 0.</span>
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text">Type RESET to confirm</span>
            </label>
            <input
              className="input input-bordered"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="RESET"
            />
          </div>

          <div className="card-actions justify-end">
            <button className="btn btn-error" disabled={!token || busy} onClick={doReset}>
              {busy ? 'Resetting...' : 'Reset ALL ratings'}
            </button>
          </div>

          {message ? (
            <div className="mt-3 text-sm">{message}</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}