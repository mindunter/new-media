import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function compact(n: number, digits = 1) {
  return new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumFractionDigits: digits,
  }).format(n)
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/*
 * One switch that pauses every looping motion on the page (post row, logo rows, globe, example
 * cycle, the light's drift), for WCAG 2.2.2. It sets data-paused on <html> so CSS loops stop too;
 * scripts read isPaused() each frame or subscribe with onPause().
 */
const pauseListeners = new Set<() => void>()
export const isPaused = () => typeof document !== 'undefined' && document.documentElement.dataset.paused === 'true'
export function setPaused(on: boolean) {
  document.documentElement.dataset.paused = String(on)
  pauseListeners.forEach((f) => f())
}
export function onPause(f: () => void) {
  pauseListeners.add(f)
  return () => void pauseListeners.delete(f)
}

export const isFinePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches
