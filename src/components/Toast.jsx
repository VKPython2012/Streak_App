function Toast({ message, actionLabel, onAction }) {
  return (
    <div
      role="status"
      className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 animate-toast-in items-center gap-3 rounded-full bg-sky-300 px-6 py-3 font-semibold text-sky-950 shadow-md motion-reduce:animate-none dark:bg-sky-400 dark:shadow-black/40"
    >
      <span>{message}</span>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="cursor-pointer rounded-full bg-sky-950/15 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-sky-950 transition hover:bg-sky-950/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-950"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export default Toast;
