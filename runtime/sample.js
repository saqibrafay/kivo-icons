// Shared motion maths. Copied by the generator into the React Native package, where the
// 'worklet' directives let Reanimated run it on the UI thread. Web playback uses the
// browser's own Web Animations API; scripts/motion.test.mjs keeps the two in agreement.
export const EASINGS = {
  linear: [0, 0, 1, 1],
  'in-out': [0.45, 0, 0.55, 1],
  out: [0.23, 1, 0.32, 1],
};

export function bezier(x1, y1, x2, y2, x) {
  'worklet';
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x1 === y1 && x2 === y2) return x;
  let lo = 0;
  let hi = 1;
  let t = x;
  for (let i = 0; i < 24; i++) {
    const u = 1 - t;
    const cx = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t;
    if (cx < x) lo = t;
    else hi = t;
    t = (lo + hi) / 2;
  }
  const u = 1 - t;
  return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
}

/** Value of one track at progress 0..1. */
export function sampleTrack(track, progress) {
  'worklet';
  const k = track.keyframes;
  if (progress <= k[0].at) return k[0].value;
  for (let i = 1; i < k.length; i++) {
    if (progress <= k[i].at) {
      const a = k[i - 1];
      const b = k[i];
      const c = track.curve;
      return a.value + (b.value - a.value) * bezier(c[0], c[1], c[2], c[3], (progress - a.at) / (b.at - a.at));
    }
  }
  return k[k.length - 1].value;
}

/** SVG matrix [a, b, c, d, e, f] for one track at progress 0..1. */
export function sampleMatrix(track, progress) {
  'worklet';
  const v = sampleTrack(track, progress);
  const x = track.pivot[0];
  const y = track.pivot[1];
  if (track.property === 'translateX') return [1, 0, 0, 1, v, 0];
  if (track.property === 'translateY') return [1, 0, 0, 1, 0, v];
  if (track.property === 'scale') return [v, 0, 0, v, x - v * x, y - v * y];
  const r = (v * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y];
}
