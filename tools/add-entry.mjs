// Adds one JSON entry, in the format described in docs/chatgpt.md, to the files in data/.
// Usage: node tools/add-entry.mjs < entry.txt
// The input can be bare JSON or a whole GitHub issue: everything from the first { to the last } is read.
// It is only ever parsed as JSON, never run. Nothing is written unless the whole entry is valid.
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { isDeepStrictEqual } from 'node:util';
import { instructionProblems } from '../tests/opcodes.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

function fail(problems) {
  console.error(problems.map((p) => `- ${p}`).join('\n'));
  process.exit(1);
}

// Shapes. Each check returns true when the value is acceptable.
const text = (v) => typeof v === 'string' && v.trim() !== '';
const whole = (v) => Number.isInteger(v) && v >= 0;
const listOf = (check) => (v) => Array.isArray(v) && v.length > 0 && v.every(check);
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const shape = (required, optional = {}) => (v) => isObject(v)
  && Object.keys(required).every((k) => k in v)
  && Object.entries(v).every(([k, value]) => (Object.hasOwn(required, k) ? required[k](value) : Object.hasOwn(optional, k) && optional[k](value)));

const base = { id: (v) => text(v) && /^[a-z][a-z0-9-]*$/.test(v), title: text, summary: text };
const flagNotes = (v) => isObject(v) && Object.entries(v).every(([k, note]) => /^[NZCIDV]$/.test(k) && text(note));
const form = shape({ mode: text, syntax: text, bytes: whole, cycles: whole }, { cyclesTaken: whole });
const anyText = (v) => typeof v === 'string';
const table = (v) => shape({ columns: listOf(anyText), rows: listOf(listOf(anyText)) })(v) && v.rows.every((r) => r.length === v.columns.length);
const strip = (v) => shape({ cyclesPerPass: whole, firstColour: whole })(v) && v.cyclesPerPass > 0 && v.firstColour < 16;

const fields = {
  sections: [{ id: base.id, title: text, shows: (v) => v === 'instructions', intro: listOf(text) }],
  instructions: [{ ...base, name: text, section: text, flags: flagNotes, forms: listOf(form) }, { note: text }],
  examples: [base, { name: text, code: text, points: listOf(text), table, strip }],
  hardware: [{ ...base, name: text, decimal: whole }, { detail: text, defaultColour: (v) => whole(v) && v < 16 }],
  flags: [{ ...base, name: text, points: listOf(text) }, { code: text }],
  addressing: [{ ...base, syntax: text, detail: text }],
  registers: [{ ...base, name: text, bits: whole, range: text, usedBy: listOf(text) }],
  timing: [{ ...base, value: text }],
};

// Names the exact fields at fault, so the message can be pasted straight back to ChatGPT.
function fieldProblems(collection, item) {
  const [required, optional = {}] = fields[collection];
  if (!isObject(item)) return [`${collection}: every item must be an object`];
  const name = `${collection} "${item.id ?? item.title ?? '?'}"`;
  return [
    ...Object.keys(required).filter((k) => !(k in item)).map((k) => `${name}: "${k}" is missing`),
    ...Object.entries(item).flatMap(([k, value]) => {
      const check = Object.hasOwn(required, k) ? required[k] : Object.hasOwn(optional, k) ? optional[k] : null;
      if (!check) return [`${name}: "${k}" is not a field that ${collection} use`];
      return check(value) ? [] : [`${name}: "${k}" has the wrong shape or an invalid value`];
    }),
  ];
}

function loadSite(override = {}) {
  const context = vm.createContext({});
  context.window = context;
  for (const [, path] of read('index.html').matchAll(/<script src="([^"]+)"/g)) {
    if (path !== 'js/app.js') vm.runInContext(override[path] ?? read(path), context, { filename: path });
  }
  return context.C64;
}

// Writes values as JavaScript in the style of the data files.
const quote = (s) => `'${JSON.stringify(s).slice(1, -1).replace(/\\"/g, '"').replace(/'/g, "\\'")}'`;
function inline(value) {
  if (typeof value === 'string') return quote(value);
  if (Array.isArray(value)) return `[${value.map(inline).join(', ')}]`;
  if (isObject(value)) return Object.keys(value).length ? `{ ${Object.entries(value).map(([k, v]) => `${k}: ${inline(v)}`).join(', ')} }` : '{}';
  return String(value);
}
function formatItem(item) {
  const lines = Object.entries(item).map(([key, value]) => (Array.isArray(value)
    ? `    ${key}: [\n${value.map((v) => `      ${inline(v)},\n`).join('')}    ],`
    : `    ${key}: ${inline(value)},`));
  return `  {\n${lines.join('\n')}\n  },\n`;
}

// Function replacements, because $ has a special meaning in a replacement string and C64 code is full of it.
function insertBefore(source, marker, addition, path) {
  const at = source.lastIndexOf(marker);
  if (at < 0) fail([`could not find where to add to ${path}`]);
  return source.slice(0, at) + addition + source.slice(at);
}

const input = readFileSync(0, 'utf8');
let entry;
try {
  entry = JSON.parse(input.slice(input.indexOf('{'), input.lastIndexOf('}') + 1));
} catch (error) {
  fail([`this is not valid JSON: ${error.message}`]);
}

const problems = [];
if (!text(entry.changelog)) problems.push('"changelog" must be one sentence describing what was added');
for (const key of Object.keys(entry)) if (key !== 'changelog' && key !== 'add') problems.push(`"${key}" is not expected at the top level`);
if (!isObject(entry.add) || !Object.keys(entry.add).length) problems.push('"add" must name at least one collection');
if (problems.length) fail(problems);

const site = loadSite();
for (const [collection, items] of Object.entries(entry.add)) {
  if (!Object.hasOwn(fields, collection)) problems.push(`"${collection}" cannot be added to. Use one of: ${Object.keys(fields).join(', ')}`);
  else if (!Array.isArray(items) || !items.length) problems.push(`"${collection}" must be a list with at least one item`);
  else for (const item of items) problems.push(...fieldProblems(collection, item));
}
if (/\u2014/.test(JSON.stringify(entry))) problems.push('em dashes are not used on this site. Use a full stop, comma or colon');
if (problems.length) fail(problems);

const { sections = [], instructions = [], hardware = [] } = entry.add;
const added = Object.values(entry.add).flat();
const taken = new Set([
  'changelog',
  ...[...read('index.html').matchAll(/ id="([^"]+)"/g)].map((m) => m[1]),
  ...[...site.sections, ...site.render.collections.flatMap((name) => [...site[name]])].map((i) => i.id),
]);
for (const { id } of added) {
  if (taken.has(id)) problems.push(`the id "${id}" is already used. This form adds new items and cannot change existing ones`);
  taken.add(id);
}
const instructionSections = [...site.sections, ...sections].filter((s) => s.shows === 'instructions').map((s) => s.id);
for (const s of sections) if (!instructions.some((i) => i.section === s.id)) problems.push(`section "${s.id}" has no instructions in this entry`);
for (const i of instructions) {
  if (site.instructions.some((old) => old.title === i.title)) problems.push(`${i.title} is already in the reference`);
  if (!instructionSections.includes(i.section)) problems.push(`${i.title}: section must be one of: ${instructionSections.join(', ')}`);
  problems.push(...instructionProblems(i));
}
for (const h of hardware) {
  if (!/^\$[0-9A-F]{4}$/.test(h.title) || parseInt(h.title.slice(1), 16) !== h.decimal) problems.push(`hardware "${h.id}": title must look like $D020 and match "decimal"`);
}
if (problems.length) fail(problems);

const changed = {};
for (const [collection, items] of Object.entries(entry.add)) {
  const path = `data/${collection}.js`;
  // New instruction groups go after the existing ones. Everything else goes at the end of its list.
  const marker = collection === 'sections' ? "  {\n    id: 'flags'," : '];';
  changed[path] = insertBefore(read(path), marker, items.map(formatItem).join(''), path);
}

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
const log = 'data/changelog.js';
const [start, sameDay] = ['C64.changelog = [\n', `  { date: '${today}', changes: [\n`];
const logSource = read(log);
const line = `    ${quote(entry.changelog)},\n`;
if (!logSource.includes(start)) fail([`could not find where to add to ${log}`]);
changed[log] = logSource.includes(start + sameDay)
  ? logSource.replace(start + sameDay, (found) => found + line)
  : logSource.replace(start, (found) => `${found}${sameDay}${line}  ] },\n`);

// Read the new files back before saving them, to prove the text survived being written as JavaScript.
const after = loadSite(changed);
const plain = (value) => JSON.parse(JSON.stringify(value));
for (const [collection, items] of Object.entries(entry.add)) for (const item of items) {
  if (!isDeepStrictEqual(plain(after[collection].find((i) => i.id === item.id)), item)) fail([`"${item.id}" changed while being written. This is a bug in tools/add-entry.mjs`]);
}
for (const [path, source] of Object.entries(changed)) writeFileSync(new URL(path, root), source);

console.log(`${entry.changelog}\n\n${Object.entries(entry.add).map(([c, items]) => `- **${c}:** ${items.map((i) => i.title).join(', ')}`).join('\n')}`);
