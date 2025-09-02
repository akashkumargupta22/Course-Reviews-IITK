import { useEffect, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { StarRating } from './StarRating';
import CourseSearchSelect from './CourseSearchSelect';
import { useMe } from '../auth/useMe';
import LoginModal from '../auth/LoginModal';

type CourseLite = { _id: string; name: string; code: string; branch: string; professors?: { _id: string; displayName: string }[] };
type CourseDetailResp = { course: CourseLite; professors: { _id: string; displayName: string }[] };

export function RatingForm() {
  const { data: me } = useMe();
  const [authOpen, setAuthOpen] = useState(false);
  const qc = useQueryClient();
  const [courseId, setCourseId] = useState('');
  const [professorIds, setProfessorIds] = useState<string[]>([]);
  const [aspects, setAspects] = useState({ teaching: 0, grading: 0, assignments: 0, difficulty: 0 });
  const [comment, setComment] = useState('');

  const { data: listResp } = useQuery({
    queryKey: ['courses', 'all'] as const,
    queryFn: async (): Promise<{ data: CourseLite[] }> =>
      (await axios.get(`/api/courses?limit=1000&sort=name_asc`)).data,
    staleTime: 60_000,
  });
  const courses = listResp?.data ?? [];

  const { data: detail } = useQuery({
    queryKey: ['course', courseId] as const,
    queryFn: async (): Promise<CourseDetailResp> => (await axios.get(`/api/courses/${courseId}`)).data,
    enabled: !!courseId,
    retry: 0,
    staleTime: 30_000,
  });

  const professors = useMemo(
    () => detail?.professors ?? courses.find((c) => c._id === courseId)?.professors ?? [],
    [detail, courses, courseId]
  );
  const hasProfs = professors && professors.length > 0;

  useEffect(() => setProfessorIds([]), [courseId]);

  const mutation = useMutation({
    mutationFn: (payload: any) => axios.post('/api/ratings', payload),
    onSuccess: async (_res, variables) => {
      const pIds: string[] = variables.professorIds || [];
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['courses'] }),
        qc.invalidateQueries({ queryKey: ['courses', 'all'] }),
        qc.invalidateQueries({ queryKey: ['professors'] }),
        courseId ? qc.invalidateQueries({ queryKey: ['course', courseId] }) : Promise.resolve(),
        ...pIds.map((id) => qc.invalidateQueries({ queryKey: ['professor', id] })),
      ]);
      (window as any).alert('Thanks for your rating!');
      setCourseId('');
      setProfessorIds([]);
      setAspects({ teaching: 0, grading: 0, assignments: 0, difficulty: 0 });
      setComment('');
    },
  });

  const disabled =
    !courseId || Object.values(aspects).some((v) => v < 1) || (hasProfs && professorIds.length === 0);

  const toggleProfessor = (id: string) =>
    setProfessorIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const submit = () =>
    mutation.mutate({ courseId, professorIds, aspects, comment });

  if (!me?.verifiedStudent) {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="alert alert-info mb-3">
        <span>You must sign in with your IITK email to submit ratings.</span>
      </div>
      <button className="btn btn-primary" onClick={() => setAuthOpen(true)}>Sign in</button>
      <LoginModal open={authOpen} setOpen={setAuthOpen} />
    </div>
  );
}

  return (
    <div className="max-w-5xl mx-auto">
      <div className="rounded-2xl border border-base-300/60 bg-base-100/90 backdrop-blur shadow-sm">
        <div className="p-6 border-b border-base-300/60">
          <h2 className="text-2xl font-extrabold">Rate a Course</h2>
          <p className="text-sm text-base-content/60 mt-1">
            Select a course, choose professor(s), and rate the aspects.
          </p>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Course + Professors */}
          <div className="space-y-4">
            <div>
              <label className="label"><span className="label-text font-medium">Course</span></label>
              <CourseSearchSelect
                items={courses}
                value={courseId}
                onChange={(id) => setCourseId(id)}
                placeholder="Type code (e.g., MTH201) or name..."
              />
            </div>

            {hasProfs && (
              <div>
                <label className="label"><span className="label-text font-medium">Professor(s)</span></label>
                <div className="flex flex-wrap gap-2">
                  {professors.map((p) => {
                    const id = (p as any)._id;
                    const checked = professorIds.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleProfessor(id)}
                        className={`btn btn-sm ${checked ? 'btn-primary' : 'btn-outline'}`}
                      >
                        {(p as any).displayName}
                      </button>
                    );
                  })}
                </div>
                {professorIds.length === 0 && (
                  <div className="text-xs text-warning mt-1">Select at least one professor.</div>
                )}
              </div>
            )}
          </div>

          {/* Right: Aspects */}
          <div className="space-y-4">
            {(['teaching', 'grading', 'assignments', 'difficulty'] as const).map((key) => (
              <div key={key} className="p-4 rounded-xl bg-base-200/70">
                <div className="flex items-center justify-between">
                  <div className="capitalize font-semibold">{key}</div>
                  <div className="text-sm text-base-content/60">{aspects[key] || 0}/5</div>
                </div>
                <div className="mt-2">
                  <StarRating value={aspects[key]} onChange={(v) => setAspects(a => ({ ...a, [key]: v }))} />
                </div>
              </div>
            ))}
          </div>

          {/* Full width: Comments */}
          <div className="lg:col-span-2">
            <label className="label"><span className="label-text font-medium">Comments (optional)</span></label>
            <textarea
              className="textarea textarea-bordered w-full"
              rows={4}
              placeholder="Share details that could help others"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
        </div>

        {/* Sticky footer */}
        <div className="p-4 border-t border-base-300/60 bg-base-100/70 flex justify-end rounded-b-2xl">
          <button className="btn btn-primary" disabled={disabled || mutation.isPending} onClick={submit}>
            {mutation.isPending ? 'Submitting...' : 'Submit Rating'}
          </button>
        </div>
      </div>
    </div>
  );
}