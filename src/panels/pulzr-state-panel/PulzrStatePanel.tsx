import type { PanelPlugin } from '@perses-dev/plugin-system';

import type { PulzrStatePanelOptions, PulzrStatePanelProps } from './pulzr-state-panel-types';
import { PulzrStatePanelComponent } from './PulzrStatePanelComponent';
import { PulzrStatePanelSettingsEditor } from './PulzrStatePanelSettingsEditor';

export const PulzrStatePanel: PanelPlugin<PulzrStatePanelOptions, PulzrStatePanelProps> = {
  PanelComponent: PulzrStatePanelComponent,
  panelOptionsEditorComponents: [{ label: 'States', content: PulzrStatePanelSettingsEditor }],
  supportedQueryTypes: ['TimeSeriesQuery'],
  // Instant for lamps: a datasource that can tell when a value began does so.
  // A timeline draws the range.
  queryOptions: (spec) => ({ mode: spec.display === 'timeline' ? 'range' : 'instant' }),
  createInitialOptions: () => ({}),
};
