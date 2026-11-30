import type { TimeSeries } from '@perses-dev/spec';

/** A stretch one value held, from a bucketed series. */
export interface ValueSpan {
  start: number;
  end: number;
  value: number;
}

/**
 * A series' buckets as the stretches each value held. A bucket runs to the
 * next one; the last one runs one step, or to `end` if that comes first. A
 * null bucket is time nothing was reported, and no stretch covers it.
 */
export function spansOf(series: TimeSeries, end: number): ValueSpan[] {
  const values = series.values;
  const step = values.length > 1 ? values[1]![0] - values[0]![0] : 0;
  const out: ValueSpan[] = [];
  values.forEach(([t, v], i) => {
    if (v === null) return;
    const until = i + 1 < values.length ? values[i + 1]![0] : Math.min(t + step, end);
    if (until <= t) return;
    const last = out[out.length - 1];
    if (last && last.value === v && last.end === t) last.end = until;
    else out.push({ start: t, end: until, value: v });
  });
  return out;
}
