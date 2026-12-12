export function printWithBodyClass(className: 'printing-project' | 'printing-checklist' | 'printing-template' | 'printing-lesson' | 'printing-joinery-guide', afterPrint?: () => void) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const body = document.body;
  let fallbackTimer = 0;
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    window.clearTimeout(fallbackTimer);
    window.removeEventListener('afterprint', cleanup);
    body.classList.remove(className);
    afterPrint?.();
  };
  body.classList.add(className);
  window.addEventListener('afterprint', cleanup, { once: true });
  fallbackTimer = window.setTimeout(cleanup, 60_000);
  try {
    window.print();
  } catch (error) {
    cleanup();
    throw error;
  }
}
