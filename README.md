# State panel for Perses

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://github.com/pulzar-net/perses-state-panel/releases/latest/download/preview-dark.png">
  <img alt="The PulzrStatePanel: equipment as On, Off and Hold badges with how long each has held" src="https://github.com/pulzar-net/perses-state-panel/releases/latest/download/preview-light.png">
</picture>

`PulzrStatePanel` shows what a value means now and since when: a controller's mode ("Hold, for 6 hours"), a list of equipment as On and Off, or a bitmask read as the flags that are set ("Door open", "Sensor fault"; "None" when clear).

```yaml
kind: Panel
spec:
  plugin:
    kind: PulzrStatePanel
    spec:
      states:
        - { value: 0, label: Off }
        - { value: 1, label: Auto, color: success }
        - { value: 2, label: Hold, color: warning }
      staleAfter: 900
```

- One series is drawn large; several are a panel of lamps, one per series, named by `labels` or the series name, each with its state as a chip and how long it has held ("5h 50m", "30d+" when it held through every reading looked at; the full sentence on hover). The panel is [@pulzr/ui](https://github.com/pulzar-net/pulzr-ui)'s indicator grid, in the dashboard theme's colors.
- `states` name values; `true` and `false` match 1 and 0. `bits` reads each value as a bitmask instead.
- Colors are `success`, `warning`, `error`, `info`, `primary`, `neutral` (the dashboard theme's, so light and dark both read) or hex.
- `seriesStates` gives a series its own `states` or `bits`, by series name, so one panel holds series whose values mean different things (a device's equipment reasons beside its on/off inputs).
- `staleAfter` (seconds) greys a value read longer ago than that.
- `display: timeline` draws each series' states over the dashboard's range instead: a lane per series, each stretch in its state's color, with how long each state held in all under it. Where a series has no value the lane is hatched and counted as time nothing was reported, so a quiet device is not read as a state. Ask the datasource for the last value in each bucket, carried forward for as long as a value holds (with the Pulzr Net datasource, `aggregate: last`, `carryForward: true` and `holdFor`).

It works with any time series datasource: the current value is each series' last, and "since" is how far back it runs unchanged. The query runs in instant mode, and a datasource that knows more says so in `metadata.latest` (`{value, time, since, sinceAtLeast}` by series name), which the panel prefers. The [Pulzr Net datasource](https://github.com/pulzar-net/perses-pulzr-datasource) does, looking back past the dashboard's range for when a value began. Series labelled `band` are left out.

## Install

Put the archive (`PulzrStatePanel-<version>.tar.gz`, from the releases) in a folder listed in the Perses server's `plugin.archive_paths`, or `npm install @pulzr/perses-state-panel` to embed it.

## Development

```bash
npm install
npm test
percli plugin test-schemas
npm run build
percli plugin build
```

### Releasing

Set the new version in `package.json` and commit. Write the release notes
in `notes.md`, then tag with them as the tag's message and push it:

```bash
git tag -a v0.2.0 --cleanup=whitespace -F notes.md && git push origin v0.2.0
```

The tag's message is the GitHub release's notes; with none, the workflow
falls back to GitHub's generated notes, and fails if those are empty too.

The Release workflow tests and builds, publishes the package to npm with provenance, and attaches the Perses plugin archive and the npm tarball to a GitHub release.

## License

Apache 2.0
