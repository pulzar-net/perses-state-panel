import type { Theme } from '@mui/material';
import type { HostPalette } from '@pulzr/ui';

/**
 * The dashboard theme's colors as @pulzr/ui reads them, so the list is drawn
 * in the board's light or dark and reads as the same part as on a device's
 * page.
 */
export function hostPalette(theme: Theme): HostPalette {
  const p = theme.palette;
  return {
    dark: p.mode === 'dark',
    text: p.text.primary,
    textSecondary: p.text.secondary,
    textTertiary: p.text.disabled,
    surface: p.background.paper,
    divider: p.divider,
    success: p.success.main,
    warning: p.warning.main,
    error: p.error.main,
    info: p.info.main,
    accent: p.primary.main,
    series: p.primary.main,
  };
}
