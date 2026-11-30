import type { PanelProps } from '@perses-dev/plugin-system';
import type { TimeSeriesData } from '@perses-dev/spec';

/** A theme color by name, or a hex color. */
export type StateColor = 'success' | 'warning' | 'error' | 'info' | 'primary' | 'neutral' | (string & {});

/** What one value means. `true` and `false` match 1 and 0. */
export interface StateName {
  value: number | boolean;
  label: string;
  color?: StateColor;
}

/** One flag of a bitmask. */
export interface BitName {
  bit: number;
  label: string;
  color?: StateColor;
}

export interface PulzrStatePanelOptions {
  /**
   * `lamps` (the default): each series' state now and since when. `timeline`:
   * each series' states over the dashboard's range, a lane per series with
   * how long each state held, from a range query (the last value a bucket).
   */
  display?: 'lamps' | 'timeline';
  states?: StateName[];
  /** Read each value as a bitmask and show the flags that are set, instead of `states`. */
  bits?: BitName[];
  /** Seconds after which a value is shown as stale. */
  staleAfter?: number;
  /** Display names by series name. */
  labels?: Record<string, string>;
  /**
   * What each series' values mean, by series name, where the series differ:
   * a device's equipment reasons beside its on/off inputs, in one panel. A
   * series not named here reads `states` or `bits`.
   */
  seriesStates?: Record<string, SeriesMeaning>;
}

export interface SeriesMeaning {
  states?: StateName[];
  bits?: BitName[];
}

export type PulzrStatePanelProps = PanelProps<PulzrStatePanelOptions, TimeSeriesData>;
