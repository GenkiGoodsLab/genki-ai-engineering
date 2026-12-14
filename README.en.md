# GENKI AI Engineering System v1.1

An experimental toolkit for structured Codex workflows: development and audit profiles, reusable skills, evidence-oriented protocols, handoff templates and local tooling for configuration synchronization and token measurement.

## Start here

Read the [original Spanish documentation](README.md) for installation, profile selection and recovery. The project is distributed under the [MIT license](LICENSE). Review the installer before running it: it can replace global agent instructions and profile files. Use an isolated test environment first; preserve existing instructions and backups. Do not share private Codex session logs.

## Project status

The toolkit is experimental. Token savings and quality improvements require controlled comparisons; no external adoption or guaranteed savings are claimed. See the [roadmap](docs/ROADMAP.md) and [contribution guide](CONTRIBUTING.md).

## Run the regression tests

From the repository root, with Node.js 22 or 24:

```sh
node --test tests/tools.test.mjs
```

Tests use temporary directories and synthetic logs; no Codex account or API key is required. The CI matrix targets Linux and Windows. See [Actions](https://github.com/GenkiGoodsLab/genki-ai-engineering/actions) for actual run results.

## Measure a local session

```sh
node tools/measure-codex.mjs 2026-01-01T00:00:00Z 2026-01-02T00:00:00Z .
```

Replace the dates and workspace with your own. The interval is start-inclusive and end-exclusive. The tool reads local session logs and emits aggregate JSON. It does not send logs to a remote service. Results depend on the available log schema and fields; missing measurements are not evidence of zero usage. Do not treat cached input or quota percentages as direct billing amounts. Inspect any output before sharing.

See the [synthetic measurement example](docs/SYNTHETIC-MEASUREMENT.md) to try the analyzer without real logs.
