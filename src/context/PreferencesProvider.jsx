import { useEffect, useMemo, useState } from 'react';
import { PreferencesContext } from './preferencesContext';

const PREFS_STORAGE_KEY = 'streaks-prefs';

function readStoredPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) {
      return { soundOn: false, ambientOn: true, cursorOn: true };
    }
    const parsed = JSON.parse(raw);
    return {
      soundOn: typeof parsed?.soundOn === 'boolean' ? parsed.soundOn : false,
      ambientOn: typeof parsed?.ambientOn === 'boolean' ? parsed.ambientOn : true,
      cursorOn: typeof parsed?.cursorOn === 'boolean' ? parsed.cursorOn : true,
    };
  } catch {
    return { soundOn: false, ambientOn: true, cursorOn: true };
  }
}

function PreferencesProvider({ children }) {
  const [soundOn, setSoundOn] = useState(() => readStoredPrefs().soundOn);
  const [ambientOn, setAmbientOn] = useState(() => readStoredPrefs().ambientOn);
  const [cursorOn, setCursorOn] = useState(() => readStoredPrefs().cursorOn);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    function handleChange(event) {
      setPrefersReducedMotion(event.matches);
    }
    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify({ soundOn, ambientOn, cursorOn }),
      );
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions).
    }
  }, [soundOn, ambientOn, cursorOn]);

  const ambientActive = ambientOn && !prefersReducedMotion;
  const cursorActive = cursorOn && !prefersReducedMotion;

  const value = useMemo(
    () => ({
      soundOn,
      setSoundOn,
      ambientOn,
      setAmbientOn,
      cursorOn,
      setCursorOn,
      prefersReducedMotion,
      ambientActive,
      cursorActive,
    }),
    [soundOn, ambientOn, cursorOn, prefersReducedMotion, ambientActive, cursorActive],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export default PreferencesProvider;
