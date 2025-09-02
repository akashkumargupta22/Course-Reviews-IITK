import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import axios from 'axios';
import type { CoursesListResp, Course } from '../types';
import { StarRating } from '../components/StarRating';
import SearchBar from '../components/SearchBar';
import { useState } from 'react';
import { useDebounced } from '../hooks/useDebounced';

async function fetchCourses(sort: string, q: string): Promise<CoursesListResp> {
  const params = new URLSearchParams({ sort, limit: '60' });
  if (q) params.set('query', q);
  const res = await axios.get<CoursesListResp>(`/api/courses?${params.toString()}`);
  return res.data;
}

// Typed query key
type CoursesKey = ['courses', string, string];

export default function Courses() {
  const [sp, setSp] = useSearchParams({ sort: 'rating_desc' });
  const sort = sp.get('sort') || 'rating_desc';

  const [q, setQ] = useState('');
  const qDeb = useDebounced(q, 300);
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery<CoursesListResp, Error, CoursesListResp, CoursesKey>({
    queryKey: ['courses', sort, qDeb],
    queryFn: () => fetchCourses(sort, qDeb),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });

  const courses: Course[] = data?.data ?? [];

  if (isLoading) return <div className="skeleton h-24 w-full" />;
  if (isError) return <div className="alert alert-error">Failed to load courses.</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <h1 className="text-4xl font-extrabold">Courses</h1>
        <div className="flex flex-col md:flex-row gap-3 md:items-center md:w-[600px]">
          <SearchBar
            value={q}
            onChange={setQ}
            placeholder="Type code (e.g., MTH201) or name…"
            onEnter={() => {
              if (courses.length > 0) navigate(`/course/${courses[0]._id}`);
            }}
          />
          <select
            className="select select-bordered"
            value={sort}
            onChange={(e) => setSp({ sort: e.target.value })}
          >
            <option value="rating_desc">Top Rated</option>
            <option value="count_desc">Most Rated</option>
            <option value="name_asc">Name A→Z</option>
          </select>
        </div>
      </div>

      <div className="text-sm text-base-content/60">
        {qDeb ? `Results for “${qDeb}” — ${courses.length}` : `Showing ${courses.length}`}
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <div
            key={c._id}
            className="group relative overflow-hidden rounded-2xl border border-base-300/60 bg-base-100/90 backdrop-blur shadow-sm hover:shadow-xl transition-all"
          >
            <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-primary/5 to-secondary/5" />
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-lg font-semibold leading-tight">
                    {c.name} <span className="text-base-content/50">({c.code})</span>
                  </div>
                  <div className="text-xs badge badge-ghost mt-1">{c.branch}</div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-extrabold">{(c.avgOverall ?? 0).toFixed(1)}</div>
                  <div className="text-xs text-base-content/60">{c.ratingCount ?? 0} ratings</div>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <StarRating value={Math.round(c.avgOverall ?? 0)} readOnly />
                <span className="text-xs text-base-content/60">avg</span>
              </div>

              <div className="mt-4 flex justify-end">
                <Link className="btn btn-sm btn-primary" to={`/course/${c._id}`}>
                  View details
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {courses.length === 0 && (
        <div className="alert mt-4">No courses match “{qDeb}”.</div>
      )}
    </div>
  );
}