import RoundButton from './RoundButton';

function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';

  return (
    <RoundButton
      size="sm"
      onClick={onToggle}
      label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <span className="material-symbols-outlined text-[24px]!" aria-hidden="true">
        {isDark ? 'light_mode' : 'dark_mode'}
      </span>
    </RoundButton>
  );
}

export default ThemeToggle;
