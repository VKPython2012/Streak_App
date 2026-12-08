import { useMagnetic } from '../hooks/useMagnetic';

function PillButton({
  variant = 'outline',
  selected = false,
  className = '',
  disabled = false,
  onPointerMove,
  onPointerLeave,
  onBlur,
  children,
  ...rest
}) {
  const { ref, handlePointerMove, resetOffset } = useMagnetic(disabled);
  const isPrimaryOrSelected = selected || variant === 'primary';

  const baseClasses = selected
    ? 'border border-sky-300 bg-sky-300 text-sky-950 dark:border-sky-400 dark:bg-sky-400'
    : variant === 'primary'
      ? 'bg-sky-300 text-sky-950 dark:bg-sky-400'
      : 'border border-slate-300 bg-white/80 text-slate-900 dark:border-sky-800 dark:bg-white/5 dark:text-sky-50';

  const fillClasses = isPrimaryOrSelected
    ? 'bg-sky-200 dark:bg-sky-300'
    : 'bg-sky-200 dark:bg-sky-400/30';

  return (
    <button
      ref={ref}
      type="button"
      disabled={disabled}
      {...rest}
      onPointerMove={(e) => {
        handlePointerMove(e);
        onPointerMove?.(e);
      }}
      onPointerLeave={(e) => {
        resetOffset();
        onPointerLeave?.(e);
      }}
      onBlur={(e) => {
        resetOffset();
        onBlur?.(e);
      }}
      className={`group relative isolate cursor-pointer overflow-hidden rounded-full font-medium shadow-sm transition duration-300 hover:shadow-md active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-40 disabled:shadow-none dark:shadow-black/40 ${baseClasses} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-0 -z-10 translate-y-full rounded-full transition-transform duration-500 ease-out group-hover:translate-y-0 ${fillClasses}`}
      />
      {children}
    </button>
  );
}

export default PillButton;
