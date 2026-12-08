import { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';

function AppHeader({ theme, onToggleTheme }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const intervalId = setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => clearInterval(intervalId);
  }, []);

  const date = now
    .toLocaleDateString('en-GB', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    .replaceAll(',', '')
    .toUpperCase();

  const time = now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <header className="relative z-10 flex h-12 shrink-0 items-center justify-between">
      <p className="font-display text-xl font-bold tracking-tight">
        STREAKS<span className="align-super text-xs">®</span>
      </p>
      <p className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60 md:block">
        {date} · {time}
      </p>
      <ThemeToggle theme={theme} onToggle={onToggleTheme} />
    </header>
  );
}

export default AppHeader;
