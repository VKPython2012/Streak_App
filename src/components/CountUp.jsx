import { useEffect, useRef, useState } from 'react';
import { usePreferences } from '../hooks/usePreferences';

function CountUp({ value, duration = 450 }) {
  const { prefersReducedMotion } = usePreferences();
  const [displayValue, setDisplayValue] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const startValue = currentRef.current;
    if (startValue === value) {
      return;
    }

    let frameId;
    let startTime = null;

    function tick(timestamp) {
      if (prefersReducedMotion) {
        currentRef.current = value;
        setDisplayValue(value);
        return;
      }

      if (startTime === null) {
        startTime = timestamp;
      }

      const t = Math.min(1, (timestamp - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = Math.round(startValue + (value - startValue) * eased);

      currentRef.current = next;
      setDisplayValue(next);

      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        currentRef.current = value;
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration, prefersReducedMotion]);

  return displayValue;
}

export default CountUp;
