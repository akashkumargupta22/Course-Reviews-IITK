import { useEffect, useState } from 'react';

const THEMES = ['forest','emerald','corporate','dracula','pastel','winter','luxury'] as const;
type Theme = typeof THEMES[number];

export default function ThemeToggle() {
  const getSaved = (): Theme =>
    (localStorage.getItem('theme') as Theme) ||
    ((document.documentElement.getAttribute('data-theme') as Theme) || 'forest');

  const [theme, setTheme] = useState<Theme>(getSaved());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  return (
    <select
      className="select select-sm select-bordered"
      value={theme}
      onChange={(e) => setTheme(e.target.value as Theme)}
      aria-label="Select theme"
      title="Theme"
    >
      {THEMES.map((t) => (
        <option key={t} value={t}>
          {t[0].toUpperCase() + t.slice(1)}
        </option>
      ))}
    </select>
  );
}