/** CSS owns the durations, including the reduced-motion override. */
export function motionDuration(token = "--motion-exit") {
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const duration = Number.parseFloat(value);
  return Number.isFinite(duration) ? duration * (value.endsWith("ms") ? 1 : 1000) : 0;
}

export function sortableTransition() {
  return {
    duration: motionDuration("--motion-normal"),
    easing: getComputedStyle(document.documentElement).getPropertyValue("--ease-standard").trim(),
    idle: true,
  };
}
