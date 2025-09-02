import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { StarRating } from '../components/StarRating';
import type { ProfessorDetailResp, Rating } from '../types';

export default function ProfessorDetail() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading, isError, error } = useQuery<ProfessorDetailResp>({
    queryKey: ['professor', id],
    queryFn: async () => (await axios.get<ProfessorDetailResp>(`/api/professors/${id}`)).data,
    enabled: !!id,
    retry: 0,
  });

  if (!id) return <div className="alert">Invalid route: missing professor id.</div>;
  if (isLoading) return <div className="skeleton h-32 w-full" />;
  if (isError || !data?.professor) {
    console.error('Professor detail error:', error);
    return <div className="alert alert-error">Failed to load professor details.</div>;
  }

  const ratings: Rating[] = data.recentRatings ?? [];
  const total = ratings.length;
  const sum = ratings.reduce((s, r) => s + (r.overall ?? 0), 0);
  const avg = total > 0 ? sum / total : 0;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="card bg-base-100 shadow border border-base-300">
        <div className="card-body">
          <h1 className="card-title text-2xl">{data.professor.displayName}</h1>
          <div className="flex items-center gap-3">
            <StarRating value={Math.round(avg)} readOnly />
            <span className="text-sm text-base-content/60">
              {avg.toFixed(2)} avg • {data.ratingCount} ratings
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {total ? (
          ratings.map((r) => (
            <div key={r._id} className="card bg-base-100 shadow border border-base-300">
              <div className="card-body">
                <div className="flex items-center justify-between">
                  <StarRating value={Math.round(r.overall ?? 0)} readOnly />
                  <span className="text-xs text-base-content/60">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </span>
                </div>
                {r.comment ? <p className="mt-2 text-sm">{r.comment}</p> : null}
              </div>
            </div>
          ))
        ) : (
          <div className="text-sm text-base-content/60">No ratings yet.</div>
        )}
      </div>
    </div>
  );
}