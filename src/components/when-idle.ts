/** Runs work once the browser is free, so page load stays responsive. */
export function whenIdle(work: () => void) {
  // Safari has no requestIdleCallback.
  if (!("requestIdleCallback" in window)) {
    const timer = setTimeout(work, 200);
    return () => clearTimeout(timer);
  }
  const id = requestIdleCallback(work, { timeout: 1500 });
  return () => cancelIdleCallback(id);
}
