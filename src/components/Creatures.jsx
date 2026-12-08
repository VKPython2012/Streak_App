import { usePreferences } from '../hooks/usePreferences';

const CREATURES = [
  { id: 'fish-a', minLevel: 1, kind: 'fish', top: '22vh', width: 48, duration: '55s', delay: '0s', direction: 'right', opacity: 0.5 },
  { id: 'fish-b', minLevel: 1, kind: 'fish', top: '58vh', width: 36, duration: '70s', delay: '-12s', direction: 'left', opacity: 0.4 },
  { id: 'fish-c', minLevel: 1, kind: 'fish', top: '78vh', width: 28, duration: '62s', delay: '-30s', direction: 'right', opacity: 0.4 },
  { id: 'school', minLevel: 3, kind: 'school', top: '40vh', width: 120, duration: '80s', delay: '-5s', direction: 'left', opacity: 0.35 },
  { id: 'manta', minLevel: 5, kind: 'manta', top: '30vh', width: 140, duration: '95s', delay: '-20s', direction: 'right', opacity: 0.3 },
  { id: 'whale', minLevel: 8, kind: 'whale', top: '66vh', width: 360, duration: '140s', delay: '0s', direction: 'left', opacity: 0.15 },
];

const SCHOOL_OFFSETS = [
  { x: 0, y: 18 },
  { x: 24, y: 6 },
  { x: 28, y: 34 },
  { x: 52, y: 18 },
  { x: 64, y: 44 },
  { x: 84, y: 10 },
  { x: 96, y: 28 },
];

function CreatureSvg({ kind, flipped }) {
  const flipClass = flipped ? 'w-full h-auto -scale-x-100' : 'w-full h-auto';

  if (kind === 'fish') {
    return (
      <svg viewBox="0 0 60 30" fill="currentColor" className={flipClass}>
        <ellipse cx="35" cy="15" rx="18" ry="9" />
        <polygon points="19,15 4,6 4,24" />
      </svg>
    );
  }

  if (kind === 'school') {
    return (
      <svg viewBox="0 0 130 60" fill="currentColor" className={flipClass}>
        {SCHOOL_OFFSETS.map((pos, index) => (
          <g key={index} transform={`translate(${pos.x}, ${pos.y})`}>
            <ellipse cx="14" cy="7" rx="8" ry="4" />
            <polygon points="7,7 0,3 0,11" />
          </g>
        ))}
      </svg>
    );
  }

  if (kind === 'manta') {
    return (
      <svg viewBox="0 0 140 70" fill="currentColor" className={flipClass}>
        <path d="M126 35 L78 6 L56 32 L4 34 L4 36 L56 38 L78 64 Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 240 80" fill="currentColor" className={flipClass}>
      <path d="M228 42 C228 24 196 14 148 16 C104 18 76 30 42 36 L14 20 L24 40 L14 60 L42 44 C76 50 112 60 156 58 C198 56 228 52 228 42 Z" />
    </svg>
  );
}

function Creatures({ level }) {
  const { ambientActive } = usePreferences();

  if (!ambientActive) {
    return null;
  }

  const visibleCreatures = CREATURES.filter((creature) => creature.minLevel <= level);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {visibleCreatures.map((creature) => {
        const isLeft = creature.direction === 'left';
        const swimClass = isLeft ? 'animate-swim-reverse' : 'animate-swim';

        return (
          <div
            key={creature.id}
            className={`absolute left-0 ${swimClass}`}
            style={{
              top: creature.top,
              animationDuration: creature.duration,
              animationDelay: creature.delay,
            }}
          >
            <div
              className="animate-bob text-sky-400 dark:text-sky-300"
              style={{ width: creature.width, opacity: creature.opacity }}
            >
              <CreatureSvg kind={creature.kind} flipped={isLeft} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Creatures;
