# Synthetic measurement example

No account, API key or personal session logs are needed.

From the repository root, run:

```sh
node --test --test-name-pattern="measurement deduplicates" tests/tools.test.mjs
```

The test creates an isolated temporary CODEX_HOME containing a synthetic session and two identical usage events with one response ID. It expects one counted response, 100 input tokens and 20 uncached input tokens (100 minus 80 cached). These are constructed values, not actual Codex performance or savings.

The fixture is deleted on test completion. Read [the test](../tests/tools.test.mjs) for the event format and assertions.

## Interpretation and limitations

- Input token totals are per recorded response, not a measure of unique text.
- Cached input is not free by definition; billing and plan limits are separate concepts.
- Attribution may be observed, inferred or unknown.
- Session schemas can change. Missing fields and unsupported events can make reports incomplete.
- A synthetic fixture validates parsing behavior, not comparative efficiency. Real benchmarks must hold task, model, settings and quality criteria constant and report variation and failures.
