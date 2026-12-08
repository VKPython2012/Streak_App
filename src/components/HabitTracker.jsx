import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePreferences } from '../hooks/usePreferences';
import AppHeader from './AppHeader';
import BreathingModal from './BreathingModal';
import Creatures from './Creatures';
import HabitCard from './HabitCard';
import LevelUpOverlay from './LevelUpOverlay';
import MenuModal from './MenuModal';
import NewHabitCard from './NewHabitCard';
import OceanMarquee from './OceanMarquee';
import PlayerStats from './PlayerStats';
import ProfileHeader from './ProfileHeader';
import RoundButton from './RoundButton';
import SectionLabel from './SectionLabel';
import StatsPanel from './StatsPanel';
import Toast from './Toast';
import { getLocalDateString } from '../lib/dates';
import { fetchDoneLogs } from '../lib/fetchDoneLogs';
import { getDailyMessage } from '../lib/messages';
import { playSound } from '../lib/sound';
import {
  calculateBestStreak,
  calculateCurrentStreak,
  getStreakBonus,
  groupDoneDatesByHabit,
} from '../lib/streaks';
import { supabase } from '../lib/supabaseClient';
import {
  BAD_SLIP_XP,
  XP_PER_LEVEL,
  calculateLevel,
  calculateTotalXP,
  calculateXPIntoLevel,
} from '../lib/xp';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'todo', label: 'To Do' },
  { id: 'good', label: 'Good' },
  { id: 'bad', label: 'Bad' },
];

function buildSubtitle(type, streak, isDone) {
  if (type === 'bad') {
    return `Log a slip: ${BAD_SLIP_XP}xp`;
  }
  const bonus = getStreakBonus(isDone ? streak : streak + 1);
  const bonusText = bonus > 0 ? `+${bonus}xp` : 'No bonus';
  return `${streak} day streak: ${bonusText}`;
}

function HabitTracker({ user, onSignOut, theme, onToggleTheme }) {
  const { soundOn, setSoundOn } = usePreferences();
  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState([]);
  const [today, setToday] = useState(() => getLocalDateString());
  const [isCreating, setIsCreating] = useState(false);
  const [editingHabitId, setEditingHabitId] = useState(null);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [isLoadingHabits, setIsLoadingHabits] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [actionError, setActionError] = useState('');
  const [isSavingHabit, setIsSavingHabit] = useState(false);
  const [restoringHabitId, setRestoringHabitId] = useState(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isBreathingOpen, setIsBreathingOpen] = useState(false);
  const [levelUpBanner, setLevelUpBanner] = useState(null);
  const [toast, setToast] = useState(null);
  const pendingToggleIds = useRef(new Set());
  const previousLevelRef = useRef(null);

  useEffect(() => {
    let ignore = false;

    async function loadHabits() {
      const [habitsResult, logsResult] = await Promise.all([
        supabase
          .from('habits')
          .select('id, name, type, active')
          .order('created_at', { ascending: true }),
        fetchDoneLogs(),
      ]);

      if (habitsResult.error || logsResult.error) {
        console.error('Unable to load habits:', habitsResult.error ?? logsResult.error);
        if (!ignore) {
          setLoadError(true);
          setIsLoadingHabits(false);
        }
        return;
      }

      if (!ignore) {
        const fetchedHabits = habitsResult.data;
        const mappedLogs = logsResult.data.map((row) => ({
          habitId: row.habit_id,
          logDate: row.log_date,
        }));
        const activeHabitCount = fetchedHabits.filter((h) => h.active).length;

        setHabits(fetchedHabits);
        setLogs(mappedLogs);
        setIsLoadingHabits(false);
        setIsCreating(activeHabitCount === 0);
      }
    }

    loadHabits();

    return () => {
      ignore = true;
    };
  }, [user.id]);

  // Keep `today` accurate if the app stays open past midnight.
  useEffect(() => {
    function syncDate() {
      const current = getLocalDateString();
      setToday((prev) => (prev === current ? prev : current));
    }

    const intervalId = setInterval(syncDate, 60000);
    document.addEventListener('visibilitychange', syncDate);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', syncDate);
    };
  }, []);

  const displayName = user.user_metadata?.full_name ?? user.user_metadata?.name ?? 'User';
  const avatarUrl = user.user_metadata?.avatar_url ?? user.user_metadata?.picture;

  const [year, month, day] = today.split('-').map(Number);
  const todayDateObj = new Date(year, month - 1, day);
  const weekday = todayDateObj.toLocaleDateString('en-GB', { weekday: 'long' });
  const longDate = todayDateObj
    .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    .toUpperCase();

  const doneDatesByHabit = useMemo(() => groupDoneDatesByHabit(logs), [logs]);
  const activeHabits = useMemo(() => habits.filter((h) => h.active), [habits]);
  const deletedHabits = useMemo(() => habits.filter((h) => !h.active), [habits]);

  const filteredHabits = useMemo(() => {
    if (filterType === 'good') {
      return activeHabits.filter((h) => h.type === 'good');
    }
    if (filterType === 'bad') {
      return activeHabits.filter((h) => h.type === 'bad');
    }
    if (filterType === 'todo') {
      return activeHabits.filter(
        (h) => h.type === 'good' && !(doneDatesByHabit.get(h.id)?.has(today) ?? false),
      );
    }
    return activeHabits;
  }, [activeHabits, filterType, doneDatesByHabit, today]);

  const bestStreak = useMemo(() => {
    const goodHabits = habits.filter((h) => h.type === 'good');
    if (goodHabits.length === 0) {
      return 0;
    }
    return Math.max(
      0,
      ...goodHabits.map((h) =>
        calculateBestStreak(doneDatesByHabit.get(h.id) ?? new Set()),
      ),
    );
  }, [habits, doneDatesByHabit]);

  const totalXP = useMemo(() => calculateTotalXP(habits, logs), [habits, logs]);
  const level = calculateLevel(totalXP);

  useEffect(() => {
    document.documentElement.style.setProperty('--depth', String(Math.min(level, 10) / 10));
    return () => {
      document.documentElement.style.removeProperty('--depth');
    };
  }, [level]);

  useEffect(() => {
    if (isLoadingHabits || loadError) {
      return;
    }
    const previous = previousLevelRef.current;
    previousLevelRef.current = level;
    if (previous !== null && level > previous) {
      playSound('levelUp', soundOn);
      const frameId = requestAnimationFrame(() => setLevelUpBanner(level));
      return () => cancelAnimationFrame(frameId);
    }
  }, [level, isLoadingHabits, loadError, soundOn]);

  useEffect(() => {
    if (levelUpBanner === null) {
      return;
    }
    const timeoutId = setTimeout(() => setLevelUpBanner(null), 4500);
    return () => clearTimeout(timeoutId);
  }, [levelUpBanner]);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timeoutId = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timeoutId);
  }, [toast]);

  const xpIntoLevel = calculateXPIntoLevel(totalXP);
  const activeGoodHabits = activeHabits.filter((h) => h.type === 'good');
  const todayTotal = activeGoodHabits.length;
  const todayDone = activeGoodHabits.filter((h) => doneDatesByHabit.get(h.id)?.has(today)).length;
  const dailyMessage = getDailyMessage(today);

  const marqueeItems = useMemo(
    () => [
      `DEPTH ${level * 100} M`,
      `TODAY ${todayDone}/${todayTotal} DONE`,
      `BEST STREAK ${bestStreak} ${bestStreak === 1 ? 'DAY' : 'DAYS'}`,
      dailyMessage,
    ],
    [level, todayDone, todayTotal, bestStreak, dailyMessage],
  );

  function setLogDone(habitId, logDate, isDone) {
    setLogs((prev) => {
      if (isDone) {
        const alreadyExists = prev.some(
          (log) => log.habitId === habitId && log.logDate === logDate,
        );
        if (alreadyExists) {
          return prev;
        }
        return [...prev, { habitId, logDate }];
      }
      return prev.filter(
        (log) => !(log.habitId === habitId && log.logDate === logDate),
      );
    });
  }

  async function handleToggle(id) {
    if (pendingToggleIds.current.has(id)) {
      return;
    }

    const logDate = getLocalDateString();
    if (logDate !== today) {
      setToday(logDate);
    }

    const habit = habits.find((h) => h.id === id);
    const doneDates = doneDatesByHabit.get(id) ?? new Set();
    const currentIsDone = doneDates.has(logDate);
    const nextIsDone = !currentIsDone;

    pendingToggleIds.current.add(id);
    setActionError('');
    setLogDone(id, logDate, nextIsDone);
    if (nextIsDone) {
      playSound(habit?.type === 'bad' ? 'slip' : 'complete', soundOn);
    } else {
      playSound('undo', soundOn);
    }

    try {
      const { error } = await supabase.from('habit_logs').upsert(
        { habit_id: id, log_date: logDate, is_done: nextIsDone },
        { onConflict: 'habit_id,log_date' },
      );

      if (error) {
        console.error(error);
        setLogDone(id, logDate, currentIsDone);
        setActionError("Couldn't save that change. Please try again.");
      }
    } catch (error) {
      console.error(error);
      setLogDone(id, logDate, currentIsDone);
      setActionError("Couldn't save that change. Please try again.");
    } finally {
      pendingToggleIds.current = new Set(
        [...pendingToggleIds.current].filter((pendingId) => pendingId !== id),
      );
    }
  }

  async function handleAddHabit({ name, type }) {
    if (isSavingHabit) {
      return;
    }

    setActionError('');
    setIsSavingHabit(true);

    try {
      const { data, error } = await supabase
        .from('habits')
        .insert({ name, type })
        .select('id, name, type')
        .single();

      setIsSavingHabit(false);

      if (error) {
        console.error(error);
        setActionError("Couldn't save that habit. Please try again.");
        return;
      }

      setHabits((prev) => [
        ...prev,
        {
          id: data.id,
          name: data.name,
          type: data.type,
          active: true,
        },
      ]);
      if (filterType !== 'all' && filterType !== data.type && !(filterType === 'todo' && data.type === 'good')) {
        setFilterType('all');
      }
      setIsCreating(false);
      playSound('add', soundOn);
    } catch (error) {
      console.error(error);
      setActionError("Couldn't save that habit. Please try again.");
    } finally {
      setIsSavingHabit(false);
    }
  }

  async function handleEditHabit(id, { name, type }) {
    if (isSavingHabit) {
      return;
    }

    setActionError('');
    setIsSavingHabit(true);

    try {
      const { error } = await supabase
        .from('habits')
        .update({ name, type })
        .eq('id', id);

      if (error) {
        console.error(error);
        setActionError("Couldn't update that habit. Please try again.");
        return;
      }

      setHabits((prev) =>
        prev.map((habit) => (habit.id === id ? { ...habit, name, type } : habit)),
      );
      setEditingHabitId(null);
      playSound('add', soundOn);
      setToast({ message: `Updated "${name}"` });
    } catch (error) {
      console.error(error);
      setActionError("Couldn't update that habit. Please try again.");
    } finally {
      setIsSavingHabit(false);
    }
  }

  const handleRestoreHabit = useCallback(
    async (id) => {
      const target = habits.find((h) => h.id === id);
      if (!target) {
        return;
      }

      const conflict = activeHabits.some(
        (h) => h.name.trim().toLowerCase() === target.name.trim().toLowerCase(),
      );
      if (conflict) {
        setActionError(`An active habit named "${target.name}" already exists.`);
        return;
      }

      setActionError('');
      setRestoringHabitId(id);

      try {
        const { error } = await supabase
          .from('habits')
          .update({ active: true })
          .eq('id', id);

        if (error) {
          console.error(error);
          setActionError("Couldn't restore that habit. Please try again.");
          return;
        }

        setHabits((prev) =>
          prev.map((habit) => (habit.id === id ? { ...habit, active: true } : habit)),
        );
        playSound('add', soundOn);
        setToast({ message: `Restored "${target.name}"` });
      } catch (error) {
        console.error(error);
        setActionError("Couldn't restore that habit. Please try again.");
      } finally {
        setRestoringHabitId(null);
      }
    },
    [habits, activeHabits, soundOn],
  );

  async function handleDelete(id) {
    const deletedHabit = habits.find((h) => h.id === id);
    setActionError('');

    try {
      const { error } = await supabase.from('habits').update({ active: false }).eq('id', id);

      if (error) {
        console.error(error);
        setActionError("Couldn't delete that habit. Please try again.");
        return;
      }

      setHabits((prev) =>
        prev.map((habit) => (habit.id === id ? { ...habit, active: false } : habit)),
      );
      if (editingHabitId === id) {
        setEditingHabitId(null);
      }
      playSound('delete', soundOn);
      if (deletedHabit) {
        setToast({
          message: `Archived "${deletedHabit.name}"`,
          actionLabel: 'Undo',
          onAction: () => handleRestoreHabit(id),
        });
      }
    } catch (error) {
      console.error(error);
      setActionError("Couldn't delete that habit. Please try again.");
    }
  }

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      const target = event.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (event.key === 'Escape') {
        if (levelUpBanner !== null) {
          setLevelUpBanner(null);
          return;
        }
        if (isMenuOpen) {
          setIsMenuOpen(false);
          return;
        }
        if (isBreathingOpen) {
          setIsBreathingOpen(false);
          return;
        }
        if (editingHabitId !== null) {
          setEditingHabitId(null);
          return;
        }
        if (isCreating) {
          setIsCreating(false);
          return;
        }
        if (isDeleteMode) {
          setIsDeleteMode(false);
        }
        return;
      }

      if (isTyping || isMenuOpen || isBreathingOpen || levelUpBanner !== null) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === 'n' && !isCreating && editingHabitId === null && !isDeleteMode && !isLoadingHabits && !loadError) {
        event.preventDefault();
        setIsCreating(true);
      } else if (key === 'd' && !isCreating && editingHabitId === null && !isLoadingHabits && !loadError) {
        event.preventDefault();
        setIsDeleteMode((prev) => !prev);
      } else if (key === 'b') {
        event.preventDefault();
        setIsBreathingOpen(true);
      } else if (key === 'm') {
        event.preventDefault();
        setIsMenuOpen(true);
      } else if (key === 's') {
        event.preventDefault();
        setSoundOn((prev) => !prev);
      } else if (key === 't') {
        event.preventDefault();
        onToggleTheme();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    levelUpBanner,
    isMenuOpen,
    isBreathingOpen,
    editingHabitId,
    isCreating,
    isDeleteMode,
    isLoadingHabits,
    loadError,
    setSoundOn,
    onToggleTheme,
  ]);

  const activeNames = activeHabits.map((h) => h.name);

  return (
    <div className="relative z-10 flex min-h-screen flex-col gap-3 p-4 text-slate-900 dark:text-sky-50 lg:h-screen lg:gap-4 lg:p-6">
      <Creatures level={level} />
      <AppHeader
        theme={theme}
        onToggleTheme={onToggleTheme}
        onOpenBreathing={() => setIsBreathingOpen(true)}
        onOpenMenu={() => setIsMenuOpen(true)}
      />
      <OceanMarquee items={marqueeItems} />

      <div className="relative z-10 grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,2.25fr)] lg:grid-rows-1 lg:gap-6">
        <aside className="order-2 flex animate-reveal-up flex-col gap-4 rounded-3xl border border-sky-100 bg-white/60 p-4 backdrop-blur-md motion-reduce:animate-none dark:border-sky-900/50 dark:bg-white/[0.04] lg:order-1">
          <SectionLabel index="01">Profile</SectionLabel>
          <section className="flex items-center rounded-2xl bg-sky-50/70 px-3 py-3 dark:bg-white/5 lg:h-[17%] lg:py-0">
            <ProfileHeader
              displayName={displayName}
              avatarUrl={avatarUrl}
              onSignOut={onSignOut}
            />
          </section>
          <section className="lg:h-[52%]">
            <PlayerStats
              level={level}
              xpIntoLevel={xpIntoLevel}
              xpPerLevel={XP_PER_LEVEL}
              bestStreak={bestStreak}
              todayDone={todayDone}
              todayTotal={todayTotal}
            />
          </section>
        </aside>

        <main
          className="order-1 flex animate-reveal-up flex-col rounded-3xl border border-sky-100 bg-white/60 p-5 backdrop-blur-md motion-reduce:animate-none dark:border-sky-900/50 dark:bg-white/[0.04] lg:order-2"
          style={{ animationDelay: '80ms' }}
        >
          <div className="mb-3 flex items-end justify-between gap-4">
            <div>
              <SectionLabel index="02">Habits</SectionLabel>
              <h1 className="font-display text-5xl font-bold leading-[0.9] tracking-tight lg:text-6xl">
                {weekday}
              </h1>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
              {longDate}
            </p>
          </div>

          {!isLoadingHabits && !loadError && activeHabits.length > 0 && (
            <div className="mb-3 flex flex-wrap items-center gap-1.5">
              {FILTER_OPTIONS.map((option) => {
                const selected = filterType === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFilterType(option.id)}
                    aria-pressed={selected}
                    className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                      selected
                        ? 'bg-sky-300 font-semibold text-sky-950 dark:bg-sky-400'
                        : 'border border-sky-100 bg-white/60 text-slate-600 hover:border-sky-300 dark:border-sky-900/50 dark:bg-white/[0.04] dark:text-sky-100/70 dark:hover:border-sky-400'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
            {isLoadingHabits ? (
              <div className="flex flex-col gap-3" aria-label="Loading habits">
                {[0, 1, 2].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="h-18 animate-pulse rounded-2xl border border-sky-100 bg-white/50 motion-reduce:animate-none dark:border-sky-900/50 dark:bg-white/[0.04]"
                  />
                ))}
              </div>
            ) : loadError ? (
              <p className="text-center text-slate-500 dark:text-sky-100/60">Couldn't load habits.</p>
            ) : (
              <>
                {filteredHabits.length === 0 && !isCreating && (
                  <p className="rounded-2xl border border-sky-100 bg-white/50 px-5 py-6 text-center text-sm text-slate-500 dark:border-sky-900/50 dark:bg-white/[0.03] dark:text-sky-100/60">
                    {activeHabits.length === 0
                      ? 'No active habits yet. Tap + below to dive in.'
                      : 'No habits match this filter.'}
                  </p>
                )}
                {filteredHabits.map((habit, index) => {
                  if (editingHabitId === habit.id) {
                    return (
                      <NewHabitCard
                        key={habit.id}
                        mode="edit"
                        initialName={habit.name}
                        initialType={habit.type}
                        existingNames={activeHabits
                          .filter((h) => h.id !== habit.id)
                          .map((h) => h.name)}
                        onConfirm={(values) => handleEditHabit(habit.id, values)}
                        onCancel={() => setEditingHabitId(null)}
                        isSaving={isSavingHabit}
                      />
                    );
                  }

                  const doneDates = doneDatesByHabit.get(habit.id) ?? new Set();
                  const isDone = doneDates.has(today);
                  const streak = habit.type === 'good' ? calculateCurrentStreak(doneDates, today) : 0;
                  const subtitle = buildSubtitle(habit.type, streak, isDone);

                  return (
                    <HabitCard
                      key={habit.id}
                      index={index + 1}
                      name={habit.name}
                      type={habit.type}
                      isDone={isDone}
                      subtitle={subtitle}
                      streak={streak}
                      onToggle={() => handleToggle(habit.id)}
                      onEdit={() => {
                        setIsCreating(false);
                        setEditingHabitId(habit.id);
                      }}
                      isDeleteMode={isDeleteMode}
                      onDelete={() => handleDelete(habit.id)}
                    />
                  );
                })}
                {isCreating && (
                  <NewHabitCard
                    existingNames={activeNames}
                    onConfirm={handleAddHabit}
                    onCancel={() => setIsCreating(false)}
                    isSaving={isSavingHabit}
                  />
                )}
              </>
            )}
          </div>

          {actionError && <p className="text-center text-sm text-red-500 dark:text-red-400">{actionError}</p>}

          <div className="sticky bottom-0 z-10 flex h-16 shrink-0 items-center justify-center gap-3 rounded-b-3xl bg-white/90 backdrop-blur-md dark:bg-[#07182b]/90 lg:static lg:bg-transparent lg:backdrop-blur-none lg:dark:bg-transparent">
            <RoundButton
              label="Add habit"
              onClick={() => {
                setEditingHabitId(null);
                setIsCreating(true);
              }}
              disabled={isCreating || isDeleteMode || isLoadingHabits || loadError}
            >
              <span className="material-symbols-outlined text-[32px]!" aria-hidden="true">add</span>
            </RoundButton>
            <RoundButton
              label="Delete mode"
              active={isDeleteMode}
              aria-pressed={isDeleteMode}
              onClick={() => {
                setEditingHabitId(null);
                setIsDeleteMode((prev) => !prev);
              }}
              disabled={isCreating || isLoadingHabits || loadError}
            >
              <span className="material-symbols-outlined text-[32px]!" aria-hidden="true">delete</span>
            </RoundButton>
          </div>
        </main>

        <section
          className="order-3 flex min-h-0 animate-reveal-up flex-col gap-4 overflow-y-auto rounded-3xl border border-sky-100 bg-white/60 p-5 backdrop-blur-md motion-reduce:animate-none dark:border-sky-900/50 dark:bg-white/[0.04] lg:order-3"
          style={{ animationDelay: '160ms' }}
        >
          <SectionLabel index="03">Stats</SectionLabel>
          <StatsPanel habits={habits} logs={logs} today={today} />
        </section>
      </div>

      {isMenuOpen && (
        <MenuModal
          onClose={() => setIsMenuOpen(false)}
          theme={theme}
          onToggleTheme={onToggleTheme}
          deletedHabits={deletedHabits}
          onRestoreHabit={handleRestoreHabit}
          restoringId={restoringHabitId}
        />
      )}

      {isBreathingOpen && (
        <BreathingModal onClose={() => setIsBreathingOpen(false)} />
      )}

      {levelUpBanner !== null && (
        <LevelUpOverlay level={levelUpBanner} onDismiss={() => setLevelUpBanner(null)} />
      )}

      {toast && (
        <Toast
          message={toast.message}
          actionLabel={toast.actionLabel}
          onAction={toast.onAction}
        />
      )}
    </div>
  );
}

export default HabitTracker;
