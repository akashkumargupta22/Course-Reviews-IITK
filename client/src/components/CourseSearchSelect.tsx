import { useEffect, useMemo, useRef, useState } from 'react';

type CourseLite = {
  _id: string;
  name: string;
  code: string;
  branch: string;
};

export default function CourseSearchSelect({
  items,
  value,
  onChange,
  placeholder = 'Search course by name or code...',
  disabled = false,
}: {
  items: CourseLite[];
  value: string;                       // selected courseId ('' if none)
  onChange: (id: string) => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const selected = useMemo(() => items.find(i => i._id === value) || null, [items, value]);

  const labelFor = (c: CourseLite) => `${c.name} (${c.code}) • ${c.branch}`;

  // Keep input showing the selected label when value changes from outside
  useEffect(() => {
    if (!open) setQuery(selected ? labelFor(selected) : '');
  }, [selected?._id, open]); // eslint-disable-line

  // Filter items based on query (when dropdown is open)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!open || !q) return items.slice(0, 50); // show first 50 when no query
    return items
      .filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.branch.toLowerCase().includes(q)
      )
      .slice(0, 100); // cap shown items
  }, [items, query, open]);

  // Close on outside click
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!open) return;
      const target = e.target as Node;
      const root = inputRef.current?.closest('[data-cs-root]') || null;
      if (root && !root.contains(target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  // Keyboard navigation
  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
      e.preventDefault();
      return;
    }
    if (!open) return;
    if (e.key === 'ArrowDown') {
      setActiveIndex(i => Math.min(filtered.length - 1, i + 1));
      e.preventDefault();
    } else if (e.key === 'ArrowUp') {
      setActiveIndex(i => Math.max(0, i - 1));
      e.preventDefault();
    } else if (e.key === 'Enter') {
      const pick = filtered[activeIndex];
      if (pick) {
        onChange(pick._id);
        setOpen(false);
        // set the input to selected label
        setQuery(labelFor(pick));
      }
      e.preventDefault();
    } else if (e.key === 'Escape') {
      setOpen(false);
      e.preventDefault();
    }
  }

  function pick(c: CourseLite) {
    onChange(c._id);
    setQuery(labelFor(c));
    setOpen(false);
    inputRef.current?.blur();
  }

  function clear() {
    setQuery('');
    onChange('');
    setOpen(false);
    inputRef.current?.focus();
  }

  // Simple highlight of query inside labels
  const Highlight = ({ text }: { text: string }) => {
    const q = query.trim();
    if (!open || !q) return <>{text}</>;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return <>{text}</>;
    return (
      <>
        {text.slice(0, idx)}
        <mark className="bg-warning/40 rounded px-0.5">{text.slice(idx, idx + q.length)}</mark>
        {text.slice(idx + q.length)}
      </>
    );
  };

  return (
    <div className="w-full" data-cs-root>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          className="input input-bordered w-full pr-20"
          placeholder={placeholder}
          value={query}
          disabled={disabled}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActiveIndex(0); }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {/* right controls */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {value ? (
            <button className="btn btn-xs" type="button" onClick={clear} title="Clear">
              Clear
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn-xs"
            onClick={() => { setOpen(o => !o); if (!open) inputRef.current?.focus(); }}
            title="Toggle"
          >
            {open ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {open && (
        <ul
          ref={listRef}
          className="menu bg-base-100 border border-base-300 rounded-box mt-2 max-h-72 overflow-auto shadow z-20"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-2 text-sm text-base-content/60">No matches</li>
          ) : (
            filtered.map((c, idx) => {
              const active = idx === activeIndex;
              const label = labelFor(c);
              return (
                <li key={c._id}>
                  <button
                    type="button"
                    className={`justify-start ${active ? 'bg-base-200' : ''}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => pick(c)}
                  >
                    <span className="truncate"><Highlight text={label} /></span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}