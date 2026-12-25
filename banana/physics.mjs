// Deterministic, time-based inverted-pendulum-inspired balancing game.
// Head tilt is expressed in mirrored screen coordinates: positive = right.
export const ROUND_SECONDS = 45;
export const START_BANANAS = 3;
export const FALL_ANGLE = 0.78;
export const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
export const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));

export function createRound(seed = 0) {
  return {
    angle: 0.035, velocity: 0.035, elapsed: 0, nextBanana: 2.2,
    bananas: START_BANANAS, status: 'playing', seed
  };
}

// No mutation on paused/finished frames; browser frame spikes are capped.
// A neutral, calm first few seconds let new players learn the controls.
export function stepRound(round, input, dt) {
  if (round.status !== 'playing' || !(dt > 0)) return round;
  const n = { ...round };
  const seconds = Math.min(dt, 0.12);
  const u = Number.isFinite(input) ? clamp(input, -1, 1) : 0;
  const steps = Math.ceil(seconds / (1 / 90));
  const h = seconds / steps;
  for (let i = 0; i < steps; i++) {
    n.elapsed += h;
    const difficulty = Math.min(2.25, 1 + (n.bananas - START_BANANAS) * 0.072);
    const gate = 0.22 + 0.78 * Math.min(1, n.elapsed / 5);
    const gust = (Math.sin(n.elapsed * 1.15 + n.seed) +
      0.48 * Math.sin(n.elapsed * 2.23 + n.seed * 1.8)) * 0.20 * difficulty * gate;
    n.velocity += (Math.sin(n.angle) * 1.65 * difficulty * (0.38 + 0.62 * Math.min(1, n.elapsed / 5)) + gust +
      u * 2.8 - n.velocity * 0.90) * h;
    n.angle += n.velocity * h;
    if (Math.abs(n.angle) >= FALL_ANGLE) {
      n.angle = clamp(n.angle, -FALL_ANGLE, FALL_ANGLE);
      n.status = 'fallen';
      break;
    }
    if (n.elapsed >= n.nextBanana) {
      if (Math.abs(n.angle) < 0.48) {
        n.bananas++;
        n.nextBanana += 2.2;
      } else {
        // Don't reward an unsafe stack, but don't bank multiple additions.
        n.nextBanana = n.elapsed + 0.45;
      }
    }
    if (n.elapsed >= ROUND_SECONDS) {
      n.elapsed = ROUND_SECONDS;
      n.status = 'complete';
      break;
    }
  }
  return n;
}

// Landmarks 33 and 263 are opposite outer eye corners. Their normalized
// coordinates must be scaled by video dimensions before computing roll.
// The selfie is mirrored, so its apparent angle has the opposite sign.
// Sort by x, making the measurement independent of anatomical left/right.
export function headRoll(landmarks, width, height) {
  if (!landmarks || !(width > 0) || !(height > 0)) return null;
  let a = landmarks[33], b = landmarks[263];
  if (!a || !b || ![a.x, a.y, b.x, b.y].every(Number.isFinite)) return null;
  if (a.x > b.x) [a, b] = [b, a];
  const dx = (b.x - a.x) * width, dy = (b.y - a.y) * height;
  if (dx < width * 0.035) return null; // too far away / sharply turned
  return -Math.atan2(dy, dx);
}

export function tiltFromRoll(roll, baseline, deadZone = Math.PI / 90, max = Math.PI / 8) {
  const a = wrapAngle(roll - baseline);
  if (Math.abs(a) <= deadZone) return 0;
  return clamp(Math.sign(a) * (Math.abs(a) - deadZone) / (max - deadZone), -1, 1);
}

export function neutralCalibration(samples) {
  if (!samples || samples.length < 10 || !samples.every(Number.isFinite)) return null;
  const sorted = [...samples].sort((a, b) => a - b);
  const span = sorted[Math.floor(sorted.length * 0.9)] - sorted[Math.floor(sorted.length * 0.1)];
  if (span > 0.14) return null; // about 8 degrees, user's head isn't steady
  return sorted[Math.floor(sorted.length / 2)];
}
