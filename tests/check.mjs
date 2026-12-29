// Checks the reference data and runs the examples. No dependencies: node tests/check.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { instructionProblems, modeSizes } from './opcodes.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const context = vm.createContext({});
context.window = context;
const scripts = [...read('index.html').matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
for (const path of scripts.filter((p) => p !== 'js/app.js')) vm.runInContext(read(path), context, { filename: path });
const C64 = context.C64;
const plain = (value) => JSON.parse(JSON.stringify(value));

let count = 0;
function check(name, run) { run(); count++; console.log(`ok  ${name}`); }

const items = C64.sections.flatMap((s) => C64.itemsFor(s));

check('every section has content and a renderer', () => {
  for (const s of C64.sections) {
    assert.ok(C64.render.collections.includes(s.shows), `${s.id}: no renderer for "${s.shows}"`);
    assert.ok(s.title && s.intro.length && C64.itemsFor(s).length, `${s.id} is incomplete`);
  }
});

check('every item is shown, with a unique id, title and summary', () => {
  const shown = new Set(items);
  for (const name of C64.render.collections) for (const i of C64[name]) assert.ok(shown.has(i), `${i.id}: "section" matches nothing`);
  for (const i of items) assert.ok(i.id && i.title && i.summary, `incomplete item: ${JSON.stringify(i)}`);
  const ids = [...items, ...C64.sections].map((i) => i.id).concat('changelog', ...[...read('index.html').matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  assert.deepEqual(ids.filter((id, n) => ids.indexOf(id) !== n), [], 'duplicate ids');
});

check('instruction sizes, cycles and flags match the official figures', () => {
  assert.deepEqual(plain(C64.instructions).flatMap(instructionProblems), []);
  for (const i of C64.instructions) for (const f of i.forms) {
    assert.equal(f.bytes, modeSizes[f.mode], `${i.title} ${f.mode}`);
    assert.equal(C64.asm.findForm(f.syntax), f, `"${f.syntax}" is not recognised as ${i.title} ${f.mode}`);
  }
});

check('all 16 colours and hardware addresses are consistent', () => {
  assert.deepEqual(plain(C64.colours.map((c) => c.value)), [...Array(16).keys()]);
  for (const c of C64.colours) assert.match(c.rgb, /^#[0-9A-F]{6}$/);
  for (const h of C64.hardware) assert.equal(parseInt(h.title.slice(1), 16), h.decimal);
});

check('PAL figures agree', () => {
  const { clockHz, cyclesPerLine, linesPerFrame } = C64.pal;
  assert.equal(cyclesPerLine * linesPerFrame, 19656);
  assert.equal((clockHz / 19656).toFixed(2), '50.12');
  assert.equal((1e6 / clockHz).toFixed(3), '1.015');
});

// A tiny 6510: just the covered instructions, with cycle costs taken from the reference data.
function run(source, { maxPasses = Infinity } = {}) {
  const program = [];
  const labels = {};
  for (const raw of source.split('\n')) {
    const line = raw.trim();
    if (line.endsWith(':')) labels[line.slice(0, -1)] = program.length;
    else if (line) {
      const form = C64.asm.findForm(line);
      assert.ok(form, `no cycle data for "${line}"`);
      const [op, operand = ''] = line.toLowerCase().split(/\s+/);
      program.push({ op, operand, form });
    }
  }
  const reg = { a: 0xaa, x: 0xaa, y: 0xaa };
  const memory = { 0xd020: 0xfe, 0xd021: 0xf6 };
  const writes = [];
  let z = false, cycles = 0, pc = 0;
  const number = (text) => parseInt(text.replace(/[#$]/g, ''), 16);
  // The top four bits of the colour registers always read back as 1.
  const store = (address, value) => { memory[address] = address >= 0xd020 && address <= 0xd021 ? value | 0xf0 : value; writes.push({ address, colour: value & 15, cycles }); };
  while (writes.length < maxPasses) {
    assert.ok(cycles < 1e6, 'the sample is still running after a million cycles');
    assert.ok(program[pc], 'the sample runs past its last line');
    const { op, operand, form } = program[pc++];
    cycles += form.cycles;
    const value = () => (operand.startsWith('#') ? number(operand) : memory[number(operand)]);
    const jump = () => { pc = labels[operand]; };
    const branch = (taken) => { if (taken) { cycles += form.cyclesTaken - form.cycles; jump(); } };
    if (/^ld[axy]$/.test(op)) { reg[op[2]] = value(); z = reg[op[2]] === 0; }
    else if (/^st[axy]$/.test(op)) store(number(operand), reg[op[2]]);
    else if (/^(in|de)[xy]$/.test(op)) { reg[op[2]] = (reg[op[2]] + (op[0] === 'i' ? 1 : -1)) & 255; z = reg[op[2]] === 0; }
    else if (/^(inc|dec)$/.test(op)) { const v = (value() + (op === 'inc' ? 1 : -1)) & 255; store(number(operand), v); z = v === 0; }
    else if (/^(cmp|cpx|cpy)$/.test(op)) z = reg[op === 'cmp' ? 'a' : op[2]] === value();
    else if (op === 'bne') branch(!z);
    else if (op === 'beq') branch(z);
    else if (op === 'jmp') jump();
    else if (op === 'rts') break;
    else assert.fail(`the test simulator does not know ${op}`);
  }
  return { cycles, writes, reg, bytes: program.reduce((sum, l) => sum + l.form.bytes, 0) };
}
const example = (id) => C64.examples.find((e) => e.id === id);
const gaps = (writes) => [...new Set(writes.slice(1).map((w, i) => w.cycles - writes[i].cycles))];

check('counted loop: 16 colours, 183 cycles, 11 bytes, ends on light grey', () => {
  const { strip, code } = example('example-counted-loop');
  const r = run(code);
  assert.deepEqual(r.writes.map((w) => w.colour), [...Array(16).keys()]);
  assert.deepEqual([r.cycles, r.bytes, r.reg.x], [183, 11, 16]);
  assert.deepEqual(gaps(r.writes), [strip.cyclesPerPass]);
  assert.equal(r.writes[0].colour, strip.firstColour);
});

check('endless loop: wraps from 15 to 0, 9 cycles a pass, 6 bytes, no registers', () => {
  const { strip, code } = example('example-endless-loop');
  const r = run(code, { maxPasses: 40 });
  assert.deepEqual(r.writes.map((w) => w.colour), [...Array(40).keys()].map((n) => (n + 15) % 16));
  assert.equal(r.bytes, 6);
  assert.deepEqual(r.reg, { a: 0xaa, x: 0xaa, y: 0xaa });
  assert.deepEqual(gaps(r.writes), [strip.cyclesPerPass]);
  assert.equal(r.writes[0].colour, strip.firstColour);
});

check('every other code sample finishes', () => {
  for (const i of items) if (i.code && i.id !== 'example-endless-loop') run(i.code, { maxPasses: 1000 });
  assert.equal(run(C64.flags[0].code).reg.x, 0);
});

check('search finds every item by its title, and ranks exact matches first', () => {
  const index = C64.search.buildIndex();
  const find = (q) => plain(C64.search.search(index, q).map((r) => r.id));
  for (const i of items) assert.ok(find(i.title).includes(i.id), i.title);
  for (const i of C64.instructions) assert.equal(find(i.title.toLowerCase())[0], i.id);
  assert.equal(find('d020')[0], 'd020');
  assert.ok(find('53280').includes('d020'));
  assert.equal(find('zero flag')[0], 'flag-z');
  assert.deepEqual(find('color'), find('colour'));
  assert.deepEqual(find('xyzzy'), []);
});

check('a newly added instruction is searchable without other changes', () => {
  C64.instructions.push({ id: 'nop', title: 'NOP', name: 'No operation', section: 'counting', summary: 'Does nothing.', flags: {}, forms: [] });
  assert.equal(C64.search.search(C64.search.buildIndex(), 'nop')[0].id, 'nop');
  C64.instructions.pop();
});

check('changelog dates are valid and newest first', () => {
  const dates = C64.changelog.map((c) => c.date);
  for (const d of dates) assert.match(d, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(plain(dates), plain(dates).sort().reverse());
});

console.log(`\n${count} checks passed`);
