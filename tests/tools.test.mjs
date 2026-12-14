import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const tool = name => fileURLToPath(new URL('../tools/' + name + '.mjs', import.meta.url));
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'genki-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const home = join(root, 'codex');
  mkdirSync(home);
  const run = (name, ...args) => spawnSync(process.execPath, [tool(name), ...args], {
    encoding: 'utf8', cwd: root, env: { ...process.env, CODEX_HOME: home, HOME: root, USERPROFILE: root }
  });
  return { root, home, run };
}
test('apply is repeatable and restore preserves original instructions', t => {
  const { home, run } = fixture(t);
  const path = join(home, 'AGENTS.md');
  writeFileSync(path, 'original');
  const first = run('sync-genki', 'apply');
  assert.equal(first.status, 0, first.stderr);
  const id = first.stdout.match(/\d{17}-[a-f0-9]{8}/)?.[0];
  assert.ok(id);
  assert.notEqual(readFileSync(path, 'utf8'), 'original');
  assert.ok(existsSync(join(home, 'genki-development.config.toml')));
  const second = run('sync-genki', 'apply');
  assert.equal(second.status, 0, second.stderr);
  assert.doesNotMatch(second.stdout, /\d{17}-[a-f0-9]{8}/);
  const restored = run('sync-genki', 'restore', id);
  assert.equal(restored.status, 0, restored.stderr);
  assert.equal(readFileSync(path, 'utf8'), 'original');
  assert.equal(existsSync(join(home, 'genki-development.config.toml')), false);
});
test('active override prevents installation', t => {
  const { home, run } = fixture(t);
  writeFileSync(join(home, 'AGENTS.override.md'), 'existing override');
  assert.notEqual(run('sync-genki', 'apply').status, 0);
  assert.equal(existsSync(join(home, 'AGENTS.md')), false);
});
test('restore refuses to overwrite subsequent edits', t => {
  const { home, run } = fixture(t);
  const first = run('sync-genki', 'apply');
  assert.equal(first.status, 0, first.stderr);
  const id = first.stdout.match(/\d{17}-[a-f0-9]{8}/)?.[0];
  writeFileSync(join(home, 'AGENTS.md'), 'later edit');
  assert.notEqual(run('sync-genki', 'restore', id).status, 0);
  assert.equal(readFileSync(join(home, 'AGENTS.md'), 'utf8'), 'later edit');
});
test('measurement deduplicates response IDs and subtracts cached input', t => {
  const { root, home, run } = fixture(t);
  const sessions = join(home, 'sessions');
  mkdirSync(sessions);
  const event = (type, payload) => ({ timestamp: '2026-01-01T12:00:00Z', type, payload });
  const usage = event('token_usage_record', { response_id: 'synthetic-1', model: 'synthetic', usage: { input_tokens: 100, cached_input_tokens: 80, output_tokens: 10 } });
  writeFileSync(join(sessions, 'sample.jsonl'), [event('session_meta', { cwd: root, source: 'cli' }), usage, usage].map(JSON.stringify).join('\n'));
  const result = run('measure-codex', '2026-01-01T00:00:00Z', '2026-01-02T00:00:00Z', root);
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.usage.principal.responses, 1);
  assert.equal(report.usage.principal.input.total, 100);
  assert.equal(report.usage.principal.uncachedInput.total, 20);
});
