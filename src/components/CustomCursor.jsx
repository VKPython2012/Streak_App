import { useEffect, useRef } from 'react';
import { usePreferences } from '../hooks/usePreferences';

function CustomCursor() {
  const { cursorActive } = usePreferences();
  const ringRef = useRef(null);

  useEffect(() => {
    if (!cursorActive) {
      return;
    }

    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!hasFinePointer) {
      return;
    }

    const ring = ringRef.current;
    if (!ring) {
      return;
    }

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let isVisible = false;
    let isHoveringInteractive = false;
    let frameId = null;

    function updateLoop() {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;

      const scale = isHoveringInteractive ? 1.55 : 1;
      ring.style.opacity = isVisible ? '1' : '0';
      ring.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) scale(${scale})`;

      frameId = requestAnimationFrame(updateLoop);
    }

    function handlePointerMove(event) {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!isVisible) {
        currentX = targetX;
        currentY = targetY;
        isVisible = true;
      }

      const target = event.target;
      isHoveringInteractive = Boolean(
        target instanceof Element &&
          target.closest('button, a, input, [role="button"]'),
      );
    }

    function handlePointerLeave() {
      isVisible = false;
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    frameId = requestAnimationFrame(updateLoop);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [cursorActive]);

  if (!cursorActive) {
    return null;
  }

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[120] hidden h-7 w-7 rounded-full border border-sky-400/70 bg-sky-300/10 opacity-0 transition-opacity duration-200 dark:border-sky-300/70 dark:bg-sky-300/10 md:block"
    />
  );
}

export default CustomCursor;
