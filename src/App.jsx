import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { usePreferences } from './hooks/usePreferences';
import { useTheme } from './hooks/useTheme';
import AmbientBackground from './components/AmbientBackground';
import CustomCursor from './components/CustomCursor';
import HabitTracker from './components/HabitTracker';
import IntroScreen from './components/IntroScreen';
import SignInScreen from './components/SignInScreen';

const INTRO_SEEN_KEY = 'streaks-intro-seen';

function App() {
  const { theme, toggleTheme } = useTheme();
  const { setSoundOn } = usePreferences();
  const { user, loading, signInWithGoogle, signOut } = useAuth();
  const [introState, setIntroState] = useState(() => {
    try {
      return sessionStorage.getItem(INTRO_SEEN_KEY) === '1' ? 'done' : 'pending';
    } catch {
      return 'pending';
    }
  });

  function handleEnter(withAudio) {
    setSoundOn(withAudio);
    try {
      sessionStorage.setItem(INTRO_SEEN_KEY, '1');
    } catch {
      // Ignore storage errors.
    }
    setIntroState('exiting');
  }

  const loadingElement = (
    <div className="relative z-10 flex h-screen items-center justify-center text-slate-900 dark:text-sky-50">
      Loading…
    </div>
  );

  return (
    <>
      <AmbientBackground />
      <CustomCursor />
      {introState !== 'pending' &&
        (loading ? (
          loadingElement
        ) : user === null ? (
          <SignInScreen onSignIn={signInWithGoogle} theme={theme} onToggleTheme={toggleTheme} />
        ) : (
          <HabitTracker user={user} onSignOut={signOut} theme={theme} onToggleTheme={toggleTheme} />
        ))}
      {introState !== 'done' && (
        <IntroScreen
          ready={!loading}
          exiting={introState === 'exiting'}
          onEnter={handleEnter}
          onExited={() => setIntroState('done')}
        />
      )}
    </>
  );
}

export default App;
