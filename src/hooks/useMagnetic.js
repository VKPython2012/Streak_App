import { useRef } from 'react';
import { usePreferences } from './usePreferences';

export function useMagnetic(disabled = false, strength = 4) {
  const ref = useRef(null);
  const { prefersReducedMotion } = usePreferences();

  function handlePointerMove(event) {
    if (disabled || prefersReducedMotion || event.pointerType !== 'mouse') {
      return;
    }
    const element = ref.current;
    if (!element) {
      return;
    }
    const rect = element.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }
    const nx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const ny = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const dx = Math.max(-1, Math.min(1, nx)) * strength;
    const dy = Math.max(-1, Math.min(1, ny)) * strength;
    element.style.translate = `${dx.toFixed(2)}px ${dy.toFixed(2)}px`;
  }

  function resetOffset() {
    if (ref.current) {
      ref.current.style.translate = '';
    }
  }

  return { ref, handlePointerMove, resetOffset };
}
