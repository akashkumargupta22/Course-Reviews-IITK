import { useRef } from 'react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search…',
  onEnter,
  autoFocus = false,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  onEnter?: () => void;
  autoFocus?: boolean;
}) {
  const ref = useRef<HTMLInputElement | null>(null);

  return (
    <div className="relative w-full">
      <input
        ref={ref}
        type="text"
        className="input input-bordered w-full pl-10 pr-20"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onEnter?.();
        }}
        autoFocus={autoFocus}
      />
      {value && (
        <button
          type="button"
          className="btn btn-sm absolute right-2 top-1/2 -translate-y-1/2"
          onClick={() => {
            onChange('');
            ref.current?.focus();
          }}
        >
          Clear
        </button>
      )}
    </div>
  );
}