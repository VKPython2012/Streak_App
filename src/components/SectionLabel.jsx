function SectionLabel({ index, children, className = '' }) {
  return (
    <p
      className={`font-mono text-[11px] uppercase tracking-[0.18em] text-slate-500 dark:text-sky-100/60 ${className}`}
    >
      {index} {children}/
    </p>
  );
}

export default SectionLabel;
