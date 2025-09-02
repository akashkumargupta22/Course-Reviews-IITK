import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { StarRating } from '../components/StarRating';
import type { CourseDetailResp, CourseRatingsResp, Rating, Professor } from '../types';

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();

  const { data: detail, isLoading, isError, error } = useQuery<CourseDetailResp>({
    queryKey: ['course', id],
    queryFn: async () => (await axios.get<CourseDetailResp>(`/api/courses/${id}`)).data,
    enabled: !!id,
    retry: 0,
  });

  const { data: ratingsData, isLoading: loadingRatings } = useQuery<CourseRatingsResp>({
    queryKey: ['courseRatings', id, 1],
    queryFn: async () => (await axios.get<CourseRatingsResp>(`/api/courses/${id}/ratings?page=1&limit=20`)).data,
    enabled: !!id,
    retry: 0,
  });

  if (!id) return <div className="alert">Invalid route: missing course id.</div>;
  if (isLoading) return <div className="skeleton h-32 w-full" />;
  if (isError || !detail?.course) {
    console.error('Course detail error:', error);
    return <div className="alert alert-error">Failed to load course details.</div>;
  }

  const course = detail.course;
  const professors: Professor[] = detail.professors ?? [];
  const ratings: Rating[] = ratingsData?.items ?? [];

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="card bg-base-100 shadow border border-base-300">
        <div className="card-body">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="card-title text-2xl">
                {course.name} <span className="text-base-content/50">({course.code})</span>
              </h1>
              <div className="text-sm text-base-content/60">{course.branch}</div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{(course.avgOverall ?? 0).toFixed(2)}</div>
              <div className="text-xs text-base-content/60">{course.ratingCount ?? 0} ratings</div>
            </div>
          </div>

          <div className="mt-2">
            <div className="font-medium">Professors</div>
            {professors.length ? (
              <div className="flex flex-col gap-2 mt-2">
                {professors.map((p) => (
                  <div key={p._id} className="flex items-center gap-2">
                    <span className="badge badge-outline">{p.displayName}</span>
                    <Link to={`/professor/${p._id}`} className="btn btn-xs btn-outline">
                      View details
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-base-content/60">No professors listed for this course.</div>
            )}
          </div>

          <div className="card-actions justify-end mt-3">
            <Link className="btn btn-primary" to="/rate">Rate this course</Link>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Recent Ratings</h2>
        {loadingRatings ? (
          <div className="skeleton h-24 w-full" />
        ) : ratings.length ? (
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