import { createReadStream } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, normalize, resolve } from 'node:path';
import { createInterface } from 'node:readline';

const [since, until, workspace = process.cwd()] = process.argv.slice(2);
const hasZone = (value) => /T.+(?:Z|[+-]\d{2}:\d{2})$/i.test(value ?? '');
const from = Date.parse(since);
const to = Date.parse(until);
if (!hasZone(since) || !hasZone(until) || !(from < to) || process.argv.length > 5) {
  console.error('Uso: node tools/measure-codex.mjs <inicio ISO con zona> <fin ISO con zona> [workspace]');
  process.exit(1);
}

const workspaceKey = (value) =>
  process.platform === 'win32' ? normalize(value).toLowerCase() : normalize(value);
const selected = workspaceKey(resolve(workspace));
const sessions = join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'sessions');
const samples = new Map();
const windows = new Map();
const reviewTimes = [];
const validCount = (value) => Number.isSafeInteger(value) && value >= 0;
const rank = { desconocida: 0, inferida: 1, observada: 2 };
let files = 0;
let malformed = 0;

for (const file of await readdir(sessions, { recursive: true })) {
  if (!file.endsWith('.jsonl')) continue;
  const lines = createInterface({ input: createReadStream(join(sessions, file)), crlfDelay: Infinity });
  const turnModels = new Map();
  let lastModel;
  let source;
  let kindKnown;
  for await (const line of lines) {
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      malformed++;
      continue;
    }
    const entry = event?.payload;
    if (!entry) continue;
    if (event.type === 'session_meta') {
      if (typeof entry.cwd !== 'string' || workspaceKey(entry.cwd) !== selected) break;
      files++;
      kindKnown = typeof entry.source === 'string' || Boolean(entry.source?.subagent || entry.parent_thread_id);
      source = typeof entry.source === 'string' && !entry.parent_thread_id ? 'principal' : 'otro';
    }
    if (!source) continue;
    if (event.type === 'turn_context' && entry.model) {
      if (entry.turn_id) turnModels.set(entry.turn_id, entry.model);
      lastModel = entry.model;
    }
    const time = Date.parse(event.timestamp);
    if (!(time >= from && time < to)) continue;
    const observedModel = entry.model ?? turnModels.get(entry.turn_id);
    const model = observedModel ?? lastModel;
    const group = model === 'codex-auto-review' ? 'revisor' : source;
    const attribution = observedModel && (group === 'revisor' || kindKnown)
      ? 'observada' : model || kindKnown ? 'inferida' : 'desconocida';
    if (event.type === 'token_usage_record' && typeof entry.response_id === 'string') {
      const { input_tokens: input, cached_input_tokens: cached, output_tokens: output,
        reasoning_output_tokens: reasoning } = entry.usage ?? {};
      const counts = Object.fromEntries(Object.entries({ input, output, reasoning })
        .filter(([, value]) => validCount(value)));
      if (validCount(input) && validCount(cached) && cached <= input) counts.uncached = input - cached;
      if (Object.keys(counts).length === 0) continue;
      const previous = samples.get(entry.response_id);
      const identity = previous && rank[previous.attribution] >= rank[attribution]
        ? { group: previous.group, attribution: previous.attribution }
        : { group, attribution };
      samples.set(entry.response_id, { ...previous, ...counts, ...identity });
    }
    if (event.type !== 'event_msg') continue;
    if (group === 'revisor' && entry.type === 'task_complete' &&
        Number.isFinite(entry.duration_ms) && entry.duration_ms >= 0) {
      reviewTimes.push(entry.duration_ms);
    }
    if (entry.type !== 'token_count') continue;
    for (const name of ['primary', 'secondary']) {
      const quota = entry.rate_limits?.[name];
      if (!Number.isFinite(quota?.used_percent) || !Number.isFinite(quota.resets_at)) continue;
      const key = JSON.stringify([name, entry.rate_limits.limit_id ?? null, quota.resets_at]);
      const value = quota.used_percent;
      const row = windows.get(key) ?? {
        window: name, minutes: quota.window_minutes ?? null,
        reset: new Date(quota.resets_at * 1000).toISOString(),
        first: { time, value }, last: { time, value }, max: value,
      };
      if (time < row.first.time) row.first = { time, value };
      if (time > row.last.time) row.last = { time, value };
      row.max = Math.max(row.max, value);
      windows.set(key, row);
    }
  }
}
const metric = (values) => {
  const sorted = values.filter(validCount).sort((a, b) => a - b);
  const at = (p) => sorted[Math.ceil(p * sorted.length) - 1] ?? null;
  return { samples: sorted.length, total: sorted.length ? sorted.reduce((a, b) => a + b, 0) : null, p50: at(.5), p95: at(.95) };
};
const usage = Object.fromEntries(['principal', 'revisor', 'otro'].map((group) => {
  const rows = [...samples.values()].filter((row) => row.group === group);
  return [group, {
    responses: rows.length,
    input: metric(rows.map((row) => row.input)),
    uncachedInput: metric(rows.map((row) => row.uncached)),
    output: metric(rows.map((row) => row.output)),
    reasoning: metric(rows.map((row) => row.reasoning)),
    attribution: Object.fromEntries(Object.keys(rank).map((kind) =>
      [kind, rows.filter((row) => row.attribution === kind).length])),
  }];
}));
console.log(JSON.stringify({
  since, until, matchedFiles: files, malformedLinesRead: malformed, usage,
  reviewDurationMs: { completed: reviewTimes.length, ...metric(reviewTimes) },
  observedQuotaPercent: [...windows.values()]
    .sort((a, b) => a.reset.localeCompare(b.reset) || a.window.localeCompare(b.window))
    .map(({ window, minutes, reset, first, last, max }) =>
      ({ window, minutes, reset, first: first.value, last: last.value, max })),
}, null, 2));
