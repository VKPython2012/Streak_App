import { usePreferences } from '../hooks/usePreferences';
import PillButton from './PillButton';
import RoundButton from './RoundButton';
import SectionLabel from './SectionLabel';

const SHORTCUTS = [
  { key: 'N', label: 'New habit' },
  { key: 'D', label: 'Delete mode' },
  { key: 'A', label: 'Badges' },
  { key: 'B', label: 'Breathing mode' },
  { key: 'M', label: 'Menu' },
  { key: 'S', label: 'Toggle sound' },
  { key: 'T', label: 'Toggle theme' },
  { key: 'ESC', label: 'Cancel / Close' },
];

function PreferenceRow({ label, description, enabled, onToggle }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-sky-50/70 px-4 py-3 dark:bg-white/5">
      <div className="min-w-0">
        <p className="font-display text-sm font-semibold">{label}</p>
        <p className="text-xs text-slate-500 dark:text-sky-100/60">{description}</p>
      </div>
      <PillButton
        variant="outline"
        selected={enabled}
        aria-pressed={enabled}
        onClick={onToggle}
        className="shrink-0 px-4 py-1 text-xs"
      >
        {enabled ? 'On' : 'Off'}
      </PillButton>
    </div>
  );
}

function MenuModal({
  onClose,
  theme,
  onToggleTheme,
  deletedHabits,
  onRestoreHabit,
  restoringId,
}) {
  const { soundOn, setSoundOn, ambientOn, setAmbientOn, cursorOn, setCursorOn } = usePreferences();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu and settings"
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/30 p-4 backdrop-blur-sm dark:bg-[#040d17]/60"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-lg animate-toast-in flex-col gap-5 overflow-y-auto rounded-3xl border border-sky-200 bg-white/95 p-6 shadow-xl backdrop-blur-md motion-reduce:animate-none dark:border-sky-800/70 dark:bg-[#091e34]/95 dark:shadow-black/50"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <SectionLabel index="00">Controls</SectionLabel>
            <h2 className="font-display text-3xl font-bold tracking-tight">Preferences & Archive</h2>
          </div>
          <RoundButton size="sm" label="Close menu" onClick={onClose}>
            <span className="material-symbols-outlined text-[20px]!" aria-hidden="true">
              close
            </span>
          </RoundButton>
        </div>

        <div className="flex flex-col gap-2">
          <SectionLabel index="01">Experience</SectionLabel>
          <PreferenceRow
            label="Sound effects"
            description="Subtle synthesized ocean tones on actions"
            enabled={soundOn}
            onToggle={() => setSoundOn((prev) => !prev)}
          />
          <PreferenceRow
            label="Ambient ocean & creatures"
            description="Bubbles, light rays, marine snow, and sea life"
            enabled={ambientOn}
            onToggle={() => setAmbientOn((prev) => !prev)}
          />
          <PreferenceRow
            label="Custom ocean cursor"
            description="Pointer ring on desktop devices"
            enabled={cursorOn}
            onToggle={() => setCursorOn((prev) => !prev)}
          />
          <PreferenceRow
            label="Dark ocean theme"
            description={theme === 'dark' ? 'Deep navy waters' : 'Sunlit surface'}
            enabled={theme === 'dark'}
            onToggle={onToggleTheme}
          />
        </div>

        <div className="flex flex-col gap-2">
          <SectionLabel index="02">Archived Habits</SectionLabel>
          {deletedHabits.length === 0 ? (
            <p className="rounded-2xl bg-sky-50/70 px-4 py-3 text-sm text-slate-500 dark:bg-white/5 dark:text-sky-100/60">
              No archived habits. Deleted habits can be restored here while keeping their past XP.
            </p>
          ) : (
            <div className="flex max-h-44 flex-col gap-2 overflow-y-auto">
              {deletedHabits.map((habit) => (
                <div
                  key={habit.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-sky-50/70 px-4 py-2.5 dark:bg-white/5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-semibold">{habit.name}</p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
                      {habit.type === 'good' ? 'Good habit' : 'Bad habit'}
                    </p>
                  </div>
                  <PillButton
                    variant="outline"
                    disabled={restoringId === habit.id}
                    onClick={() => onRestoreHabit(habit.id)}
                    className="shrink-0 px-3.5 py-1 text-xs"
                  >
                    {restoringId === habit.id ? 'Restoring…' : 'Restore'}
                  </PillButton>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <SectionLabel index="03">Shortcuts</SectionLabel>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {SHORTCUTS.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-2 rounded-xl bg-sky-50/70 px-3 py-2 dark:bg-white/5"
              >
                <span className="text-xs text-slate-600 dark:text-sky-100/80">{item.label}</span>
                <kbd className="rounded-md border border-sky-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:border-sky-800 dark:bg-white/10 dark:text-sky-200">
                  {item.key}
                </kbd>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MenuModal;
