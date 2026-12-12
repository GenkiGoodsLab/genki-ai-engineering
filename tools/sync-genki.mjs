import { createHash, randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const home = resolve(process.env.CODEX_HOME || join(homedir(), '.codex'));
const userAgents = join(homedir(), '.agents');
const core = ['AGENTS.md', 'genki-development.config.toml', 'genki-audit.config.toml'];
const skills = ['creative-laboratory', 'evidence-quality', 'product-discovery', 'project-architecture'];
const plan = new Map([...core.map((name) => [name, name.endsWith('.toml') ? 'profiles/' + name : name]),
  ...skills.map((name) => ['skills/' + name + '/SKILL.md', 'skills/' + name + '/SKILL.md'])]);
const hash = (data) => data === null ? null : createHash('sha256').update(data).digest('hex');
const fail = (message) => { throw new Error(message); };

async function stat(path) {
  try { return await lstat(path); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

async function safePath(base, path) {
  let target = base;
  for (const part of path.split('/')) {
    target = join(target, part);
    if ((await stat(target))?.isSymbolicLink()) fail('Se encontró un enlace en un destino de GENKI.');
  }
  return target;
}

async function read(path) {
  const item = await stat(path);
  if (!item) return null;
  if (!item.isFile()) fail('Un destino de GENKI no es un archivo regular.');
  return readFile(path);
}

async function write(path, data) {
  if (data === null) {
    await unlink(path);
    return;
  }
  await mkdir(dirname(path), { recursive: true });
  const temp = path + '.' + randomUUID() + '.tmp';
  await writeFile(temp, data, { flag: 'wx' });
  try { await rename(temp, path); }
  catch (error) { await unlink(temp); throw error; }
}

async function apply(args) {
  const keepProfiles = args.includes('--keep-profiles');
  const selection = args.filter((arg) => arg !== '--keep-profiles');
  if (selection.some((skill) => !skills.includes(skill))) fail('Skill GENKI desconocida.');
  const override = await read(await safePath(home, 'AGENTS.override.md'));
  if (override?.toString().trim()) fail('Existe un AGENTS.override.md activo. Revisa su precedencia antes de aplicar.');
  const names = [...(keepProfiles ? ['AGENTS.md'] : core), ...[...new Set(selection)].map((name) => 'skills/' + name + '/SKILL.md')];
  const changes = [];
  for (const name of names) {
    const legacy = await safePath(home, name);
    const useUserSkills = name.startsWith('skills/') && !(await stat(legacy));
    const target = useUserSkills ? await safePath(userAgents, name) : legacy;
    const before = await read(target);
    const next = await readFile(join(root, plan.get(name)));
    if (hash(before) !== hash(next)) changes.push({ name, target, useUserSkills, before, next });
  }
  if (changes.length === 0) { console.log('GENKI ya está sincronizado.'); return; }
  const id = new Date().toISOString().replace(/\D/g, '').slice(0, 17) + '-' + randomUUID().slice(0, 8);
  const backup = await safePath(home, 'genki-backups/' + id);
  await mkdir(backup, { recursive: true });
  const index = [];
  for (const { name, useUserSkills, before, next } of changes) {
    if (before !== null) await write(join(backup, name), before);
    index.push({ name, useUserSkills, before: hash(before), installed: hash(next) });
  }
  await write(join(backup, 'index.json'), JSON.stringify(index, null, 2));
  console.log('Copia de recuperación: ' + id);
  for (const { target, before, next } of changes) {
    if (hash(await read(target)) !== hash(before)) fail('Cambió un destino después de guardar la copia.');
    await write(target, next);
  }
  console.log('Archivos sincronizados: ' + changes.length);
}

async function restore(id) {
  if (!/^\d{17}-[a-f0-9]{8}$/.test(id ?? '')) fail('Identificador de recuperación inválido.');
  const backup = await safePath(home, 'genki-backups/' + id);
  const index = JSON.parse(await readFile(await safePath(backup, 'index.json'), 'utf8'));
  if (!Array.isArray(index) || index.some(({ name }) => !plan.has(name))) fail('Copia de recuperación inválida.');
  const pending = [];
  for (const { name, useUserSkills, before, installed } of index) {
    if (useUserSkills && !name.startsWith('skills/')) fail('Copia de recuperación inválida.');
    const target = await safePath(useUserSkills ? userAgents : home, name);
    const current = hash(await read(target));
    if (current === before) continue;
    if (current !== installed) fail('Hay cambios posteriores. Revisa la copia antes de restaurar.');
    const original = before === null ? null : await read(await safePath(backup, name));
    if (hash(original) !== before) fail('La copia de recuperación está incompleta o cambió.');
    pending.push({ target, original, installed });
  }
  for (const { target, original, installed } of pending) {
    if (hash(await read(target)) !== installed) fail('El destino cambió desde la comprobación.');
    await write(target, original);
  }
  console.log('Archivos recuperados: ' + pending.length);
}

try {
  const [action, ...args] = process.argv.slice(2);
  if (action === 'apply') await apply(args);
  else if (action === 'restore' && args.length === 1) await restore(args[0]);
  else fail('Uso: node tools/sync-genki.mjs apply [--keep-profiles] [skill ...] | restore <copia>');
} catch (error) {
  console.error(error.code ? 'GENKI no pudo completar la operación (' + error.code + ').' : error.message);
  process.exitCode = 1;
}
