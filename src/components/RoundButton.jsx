import { useMagnetic } from '../hooks/useMagnetic';

function RoundButton({
  label,
  size = 'md',
  active = false,
  className = '',
  disabled = false,
  onPointerMove,
  onPointerLeave,
  onBlur,
  children,
  ...rest
}) {
  const { ref, handlePointerMove, resetOffset } = useMagnetic(disabled);
  const sizeClasses = size === 'sm' ? 'h-10 w-10' : 'h-14 w-14';

  const baseClasses = active
    ? 'border-red-400 bg-red-50 text-red-500 dark:bg-red-400/10 dark:text-red-400'
    : 'border-slate-300 bg-white/80 text-slate-900 dark:border-sky-800 dark:bg-white/5 dark:text-sky-50';

  const fillClasses = active
    ? 'bg-red-100 dark:bg-red-400/20'
    : 'bg-sky-200 dark:bg-sky-400/30';

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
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
      className={`group relative isolate flex cursor-pointer items-center justify-center overflow-hidden rounded-full border shadow-sm transition duration-300 hover:shadow-md active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-40 disabled:shadow-none dark:shadow-black/40 ${sizeClasses} ${baseClasses} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-0 -z-10 translate-y-full rounded-full transition-transform duration-500 ease-out group-hover:translate-y-0 ${fillClasses}`}
      />
      {children}
    </button>
  );
}

export default RoundButton;
