import { Box, Stack, Typography, useTheme } from '@mui/material';
import { useTimeRange } from '@perses-dev/plugin-system';
import { formatDistanceStrict } from 'date-fns';
import { IndicatorGrid, paletteVars, spanText, StateTimeline } from '@pulzr/ui';
import type { ReactElement } from 'react';

import { resolveColor } from './color';
import type { Current } from './current';
import { currentOf } from './current';
import type { Meaning } from './meaning';
import { flagsOf, stateOf } from './meaning';
import { hostPalette } from './palette';
import { spansOf } from './spans';
import type { PulzrStatePanelOptions, PulzrStatePanelProps } from './pulzr-state-panel-types';

function Badge({ meaning, large }: { meaning: Meaning; large?: boolean }): ReactElement {
  const theme = useTheme();
  const color = resolveColor(meaning.color, theme);
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-block',
        px: large ? 1.5 : 1,
        py: large ? 0.5 : 0.25,
        borderRadius: 1,
        fontWeight: 600,
        fontSize: large ? '1.25rem' : '0.8125rem',
        color,
        bgcolor: `color-mix(in srgb, ${color} 16%, transparent)`,
      }}
    >
      {meaning.label}
    </Box>
  );
}

/** "for 6 hours", or "for at least 1 day" when it held through every reading looked at. */
function held(now: Current, at: number): string | undefined {
  if (now.since === null) return undefined;
  return `for ${now.sinceAtLeast ? 'at least ' : ''}${formatDistanceStrict(now.since, at)}`;
}

/** A lamp's "5h 50m", or "30d+" when it held through every reading looked at. */
function heldShort(now: Current, at: number): string | undefined {
  if (now.since === null) return undefined;
  return `${spanText(at - now.since)}${now.sinceAtLeast ? '+' : ''}`;
}

function meanings(value: number, spec: PulzrStatePanelOptions, series?: string): Meaning[] {
  const own = series === undefined ? undefined : spec.seriesStates?.[series];
  const bits = own ? own.bits : spec.bits;
  const states = own ? own.states : spec.states;
  if (bits?.length) {
    const flags = flagsOf(value, bits);
    return flags.length ? flags : [{ label: 'None', color: 'success' }];
  }
  return [stateOf(value, states)];
}

/**
 * The lamps share the panel's height. IndicatorGrid's rows are 34px, a
 * device page's; a panel a few pixels shorter than its rows became a scroll
 * box of its own, which takes a wheel or a swipe that starts on it and leaves
 * the board where it was. Here the rows give up height down to 24px before
 * anything scrolls, and keep 34px when there is room. Only a list that does
 * not fit even then scrolls.
 */
const FIT = {
  overflowY: 'auto',
  '& > div': { height: '100%', overflow: 'visible', alignContent: 'start', gridAutoRows: 'minmax(24px, 34px)' },
  '& > div > div': { height: 'auto' },
} as const;

export function PulzrStatePanelComponent({ queryResults, spec }: PulzrStatePanelProps): ReactElement {
  const theme = useTheme();
  // The dashboard's now, which moves when it refreshes.
  const range = useTimeRange().absoluteTimeRange;
  const at = range.end.getTime();

  if (spec.display === 'timeline') {
    const series = queryResults.flatMap((result) => result.data.series.filter((s) => !s.labels?.band));
    if (series.length === 0) {
      return (
        <Stack height="100%" alignItems="center" justifyContent="center">
          <Typography color="text.secondary">No data</Typography>
        </Stack>
      );
    }
    return (
      <Box height="100%" px={2} py={1} sx={{ overflowY: 'auto' }} style={paletteVars(hostPalette(theme))}>
        <StateTimeline
          from={range.start.getTime()}
          to={at}
          lanes={series.map((s) => ({
            label: spec.labels?.[s.name] ?? s.name,
            spans: spansOf(s, at).map((span) => {
              const named = meanings(span.value, spec, s.name);
              return {
                start: span.start,
                end: span.end,
                label: named.map((m) => m.label).join(', '),
                color: named[0]?.color,
              };
            }),
          }))}
        />
      </Box>
    );
  }

  const rows = queryResults.flatMap((result) => currentOf(result.data));
  const isStale = (now: Current): boolean => spec.staleAfter !== undefined && at - now.time > spec.staleAfter * 1000;

  if (rows.length === 0) {
    return (
      <Stack height="100%" alignItems="center" justifyContent="center">
        <Typography color="text.secondary">No data</Typography>
      </Stack>
    );
  }

  if (rows.length === 1) {
    const now = rows[0]!;
    return (
      <Stack
        height="100%"
        alignItems="flex-start"
        justifyContent="center"
        spacing={1}
        px={2}
        sx={{ opacity: isStale(now) ? 0.5 : 1 }}
      >
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {now.value === null ? null : meanings(now.value, spec, now.name).map((m) => <Badge key={m.label} meaning={m} large />)}
        </Stack>
        <Typography variant="body2" color="text.secondary">
          {held(now, at)}
        </Typography>
      </Stack>
    );
  }

  // Several series: a panel of lamps, the indicator grid a device's own page
  // draws its states with, in the board's colors.
  return (
    <Box height="100%" sx={FIT} style={paletteVars(hostPalette(theme))}>
      {/* Wide enough for a name, its state and how long it has held: two to a
          row at half a board's width, four across a whole one. */}
      <IndicatorGrid
        min={240}
        items={rows.map((now) => ({
          label: spec.labels?.[now.name] ?? now.name,
          state: now.value === null ? null : meanings(now.value, spec, now.name).map((m) => ({ label: m.label, color: m.color })),
          meta: heldShort(now, at),
          title: held(now, at),
          stale: isStale(now),
        }))}
      />
    </Box>
  );
}
