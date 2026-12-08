import PillButton from './PillButton';
import ThemeToggle from './ThemeToggle';

function SignInScreen({ onSignIn, theme, onToggleTheme }) {
  return (
    <div className="relative z-10 flex h-screen flex-col items-center justify-center gap-8 overflow-hidden text-slate-900 dark:text-sky-50">
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-200/60 blur-3xl dark:bg-sky-500/20" />
      <div className="absolute right-6 top-6">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
      <h1 className="relative font-display text-[22vw] font-bold leading-[0.8] tracking-tighter lg:text-[14rem]">
        STREAKS
      </h1>
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
        (A habit tracker for people who keep showing up)
      </p>
      <PillButton variant="primary" className="px-8 py-3 text-xl" onClick={onSignIn}>
        Sign in with Google
      </PillButton>
      <p className="absolute bottom-6 left-6 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60">
        ©2026
      </p>
    </div>
  );
}

export default SignInScreen;
