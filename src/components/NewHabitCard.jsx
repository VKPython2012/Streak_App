import { useState } from 'react';
import PillButton from './PillButton';

function NewHabitCard({ onConfirm, onCancel, isSaving }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('good');

  function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName || isSaving) {
      return;
    }

    onConfirm({ name: trimmedName, type });
  }

  const goodSelected = type === 'good';
  const badSelected = type === 'bad';

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center justify-between gap-3 rounded-2xl border border-sky-300 bg-white/70 px-5 py-3 dark:border-sky-400/60 dark:bg-white/[0.04]"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Habit name"
          aria-label="Habit name"
          maxLength={30}
          autoFocus
          className="w-full border-b-2 border-slate-300 bg-transparent font-display text-xl font-semibold placeholder:font-normal placeholder:text-slate-400 focus:border-sky-400 focus:outline-none dark:border-sky-800 dark:placeholder:text-sky-100/40"
        />

        <div className="flex gap-2">
          <PillButton
            type="button"
            variant="outline"
            selected={goodSelected}
            className="px-4 py-1 text-sm"
            onClick={() => setType('good')}
            aria-pressed={goodSelected}
          >
            Good
          </PillButton>
          <PillButton
            type="button"
            variant="outline"
            selected={badSelected}
            className="px-4 py-1 text-sm"
            onClick={() => setType('bad')}
            aria-pressed={badSelected}
          >
            Bad
          </PillButton>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          aria-label="Confirm new habit"
          disabled={name.trim() === '' || isSaving}
          className="flex cursor-pointer items-center justify-center text-sky-600 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:pointer-events-none disabled:opacity-40 dark:text-sky-300"
        >
          <span className="material-symbols-outlined text-[32px]!" aria-hidden="true">
            check
          </span>
        </button>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Cancel new habit"
          className="flex cursor-pointer items-center justify-center text-slate-500 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 dark:text-sky-100/60"
        >
          <span className="material-symbols-outlined text-[32px]!" aria-hidden="true">
            delete
          </span>
        </button>
      </div>
    </form>
  );
}

export default NewHabitCard;
