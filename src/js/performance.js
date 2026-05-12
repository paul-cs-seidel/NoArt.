/**
 * Performance-Hinweise und Background-Animation-Handling.
 */

export function enablePerformanceOptimizations() {
  document.addEventListener('visibilitychange', () => {
    document.body.style.animationPlayState = document.hidden ? 'paused' : 'running';
  });
}
