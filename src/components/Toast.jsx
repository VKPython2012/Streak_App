function Toast({ message }) {
  return (
    <div
      role="status"
      className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 animate-toast-in rounded-full bg-sky-300 px-6 py-3 font-semibold text-sky-950 shadow-md motion-reduce:animate-none dark:bg-sky-400 dark:shadow-black/40"
    >
      {message}
    </div>
  );
}

export default Toast;
