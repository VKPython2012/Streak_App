import PillButton from './PillButton';

function ProfileHeader({ displayName, avatarUrl, onSignOut }) {
  return (
    <div className="flex w-full items-center gap-4">
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-sky-300 dark:ring-sky-400"
        />
      ) : (
        <span
          className="material-symbols-outlined shrink-0 text-[64px]! text-slate-400 dark:text-sky-100/50"
          aria-hidden="true"
        >
          account_circle
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <p className="w-full truncate font-display text-lg font-bold">{displayName}</p>
        <PillButton variant="outline" className="px-4 py-1 text-sm" onClick={onSignOut}>
          Sign Out
        </PillButton>
      </div>
    </div>
  );
}

export default ProfileHeader;
