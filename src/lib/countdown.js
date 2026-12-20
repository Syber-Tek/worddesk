// Remaining time for the pre-service countdown. Pure so the projector's tick
// and the tests agree on the rounding: show the next whole second, never 00:00
// while time is left.

export const countdownRemaining = (endsAt, now = Date.now()) =>
  Math.max(0, Math.ceil(((Number(endsAt) || 0) - now) / 1000));

export const formatCountdown = (endsAt, now = Date.now()) => {
  const remaining = countdownRemaining(endsAt, now);
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  return {
    remaining,
    label: `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
    // The last ten seconds get the big 5…4…3… treatment.
    finalSeconds: remaining > 0 && remaining <= 10 ? remaining : null,
  };
};
