export function interpolate(xs: number[], ys: number[], x: number): number {
  const last = xs.length - 1;
  if (x <= xs[0]) return ys[0];
  if (x >= xs[last]) return ys[last];

  let lo = 0;
  let hi = last;
  while (hi - lo > 1) {
    const mid = (lo + hi) >>> 1;
    if (xs[mid] === x) return ys[mid];
    if (xs[mid] < x) lo = mid;
    else hi = mid;
  }

  const ratio = (x - xs[lo]) / (xs[hi] - xs[lo]);
  return ys[lo] + ratio * (ys[hi] - ys[lo]);
}
