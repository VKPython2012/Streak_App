import { useEffect, useState } from 'react';
import { usePreferences } from '../hooks/usePreferences';
import RoundButton from './RoundButton';
import ThemeToggle from './ThemeToggle';

function AppHeader({ theme, onToggleTheme, onOpenBreathing, onOpenMenu }) {
  const { soundOn, setSoundOn } = usePreferences();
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
    <header className="relative z-10 flex h-12 shrink-0 items-center justify-between gap-3">
      <p className="font-display text-xl font-bold tracking-tight">
        STREAKS<span className="align-super text-xs">®</span>
      </p>
      <p className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60 md:block">
        {date} · {time}
      </p>
      <div className="flex items-center gap-2">
        <RoundButton
          size="sm"
          label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
          aria-pressed={soundOn}
          onClick={() => setSoundOn((prev) => !prev)}
        >
          <span className="material-symbols-outlined text-[20px]!" aria-hidden="true">
            {soundOn ? 'volume_up' : 'volume_off'}
          </span>
        </RoundButton>
        {onOpenBreathing && (
          <RoundButton size="sm" label="Open breathing mode" onClick={onOpenBreathing}>
            <span className="material-symbols-outlined text-[20px]!" aria-hidden="true">
              air
            </span>
          </RoundButton>
        )}
        {onOpenMenu && (
          <RoundButton size="sm" label="Open menu and settings" onClick={onOpenMenu}>
            <span className="material-symbols-outlined text-[20px]!" aria-hidden="true">
              menu
            </span>
          </RoundButton>
        )}
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  );
}

export default AppHeader;
