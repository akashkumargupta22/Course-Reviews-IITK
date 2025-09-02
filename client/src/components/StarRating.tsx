import { useState } from 'react';

type Props = {
  value?: number;
  onChange?: (v: number) => void;
  size?: number;
  readOnly?: boolean;
};

const StarIcon = ({ filled, size = 28 }: { filled: boolean; size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    className={`transition-colors ${filled ? 'text-yellow-400' : 'text-base-300'} fill-current`}
    aria-hidden="true"
  >
    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
  </svg>
);

export function StarRating({ value = 0, onChange, size = 28, readOnly = false }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const current = hover ?? value;

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className={`p-0 m-0 bg-transparent border-0 ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
          onMouseEnter={() => !readOnly && setHover(n)}
          onMouseLeave={() => !readOnly && setHover(null)}
          onClick={() => !readOnly && onChange?.(n)}
          aria-label={`${n} star`}
        >
          <StarIcon filled={current >= n} size={size} />
        </button>
      ))}
    </div>
  );
}