import { useEffect, useMemo, useRef, useState } from 'react';
import AppHeader from './AppHeader';
import Creatures from './Creatures';
import HabitCard from './HabitCard';
import NewHabitCard from './NewHabitCard';
import PlayerStats from './PlayerStats';
import ProfileHeader from './ProfileHeader';
import RoundButton from './RoundButton';
import SectionLabel from './SectionLabel';
import StatsPanel from './StatsPanel';
import Toast from './Toast';
import { getLocalDateString } from '../lib/dates';
import { fetchDoneLogs } from '../lib/fetchDoneLogs';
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

function buildSubtitle(type, streak, isDone) {
  if (type === 'bad') {
    return `Log a slip: ${BAD_SLIP_XP}xp`;
  }
  const bonus = getStreakBonus(isDone ? streak : streak + 1);
  const bonusText = bonus > 0 ? `+${bonus}xp` : 'No bonus';
  return `${streak} day streak: ${bonusText}`;
}

function HabitTracker({ user, onSignOut, theme, onToggleTheme }) {
  const [habits, setHabits] = useState([]);
  const [logs, setLogs] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [isLoadingHabits, setIsLoadingHabits] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [actionError, setActionError] = useState('');
  const [isSavingHabit, setIsSavingHabit] = useState(false);
  const [toast, setToast] = useState('');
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

  const displayName = user.user_metadata?.full_name ?? user.user_metadata?.name ?? 'User';
  const avatarUrl = user.user_metadata?.avatar_url ?? user.user_metadata?.picture;

  const now = new Date();
  const weekday = now.toLocaleDateString('en-GB', { weekday: 'long' });
  const longDate = now
    .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    .toUpperCase();

  const today = getLocalDateString();
  const doneDatesByHabit = useMemo(() => groupDoneDatesByHabit(logs), [logs]);
  const activeHabits = habits.filter((h) => h.active);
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
      setToast(`Level up! You reached level ${level}`);
    }
  }, [level, isLoadingHabits, loadError]);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timeoutId = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(timeoutId);
  }, [toast]);

  const xpIntoLevel = calculateXPIntoLevel(totalXP);
  const activeGoodHabits = activeHabits.filter((h) => h.type === 'good');
  const todayTotal = activeGoodHabits.length;
  const todayDone = activeGoodHabits.filter((h) => doneDatesByHabit.get(h.id)?.has(today)).length;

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
    const doneDates = doneDatesByHabit.get(id) ?? new Set();
    const currentIsDone = doneDates.has(logDate);
    const nextIsDone = !currentIsDone;

    pendingToggleIds.current.add(id);
    setActionError('');
    setLogDone(id, logDate, nextIsDone);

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
      setIsCreating(false);
    } catch (error) {
      console.error(error);
      setActionError("Couldn't save that habit. Please try again.");
    } finally {
      setIsSavingHabit(false);
    }
  }

  async function handleDelete(id) {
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
    } catch (error) {
      console.error(error);
      setActionError("Couldn't delete that habit. Please try again.");
    }
  }

  return (
    <div className="relative z-10 flex min-h-screen flex-col gap-4 p-4 text-slate-900 dark:text-sky-50 lg:h-screen lg:gap-6 lg:p-6">
      <Creatures level={level} />
      <AppHeader theme={theme} onToggleTheme={onToggleTheme} />
      <div className="relative z-10 grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,2.25fr)] lg:grid-rows-1 lg:gap-6">
        <aside className="order-2 flex flex-col gap-4 rounded-3xl border border-sky-100 bg-white/60 p-4 backdrop-blur-md dark:border-sky-900/50 dark:bg-white/[0.04] lg:order-1">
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

        <main className="order-1 flex flex-col rounded-3xl border border-sky-100 bg-white/60 p-5 backdrop-blur-md dark:border-sky-900/50 dark:bg-white/[0.04] lg:order-2">
          <div className="mb-4 flex items-end justify-between gap-4">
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
          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
            {isLoadingHabits ? (
              <p className="text-center text-slate-500 dark:text-sky-100/60">Loading habits…</p>
            ) : loadError ? (
              <p className="text-center text-slate-500 dark:text-sky-100/60">Couldn't load habits.</p>
            ) : (
              <>
                {activeHabits.map((habit, index) => {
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
                      isDeleteMode={isDeleteMode}
                      onDelete={() => handleDelete(habit.id)}
                    />
                  );
                })}
                {isCreating && (
                  <NewHabitCard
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
              onClick={() => setIsCreating(true)}
              disabled={isCreating || isDeleteMode || isLoadingHabits || loadError}
            >
              <span className="material-symbols-outlined text-[32px]!" aria-hidden="true">add</span>
            </RoundButton>
            <RoundButton
              label="Delete mode"
              active={isDeleteMode}
              aria-pressed={isDeleteMode}
              onClick={() => setIsDeleteMode((prev) => !prev)}
              disabled={isCreating || isLoadingHabits || loadError}
            >
              <span className="material-symbols-outlined text-[32px]!" aria-hidden="true">delete</span>
            </RoundButton>
          </div>
        </main>

        <section className="order-3 flex min-h-0 flex-col gap-4 overflow-y-auto rounded-3xl border border-sky-100 bg-white/60 p-5 backdrop-blur-md dark:border-sky-900/50 dark:bg-white/[0.04] lg:order-3">
          <SectionLabel index="03">Stats</SectionLabel>
          <StatsPanel habits={habits} logs={logs} today={today} />
        </section>
      </div>
      {toast && <Toast message={toast} />}
    </div>
  );
}

export default HabitTracker;
