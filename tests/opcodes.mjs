// Official 6510 sizes, cycles and flags, used to catch mistakes in data/instructions.js.
// This is a safety net, not content: nothing here appears on the site.
// It covers only the addressing modes the site can display (see findForm in js/asm.js).
// Figures checked against https://www.masswerk.at/6502/6502_instruction_set.html

export const modeSizes = { Implied: 1, Immediate: 2, 'Zero page': 2, Relative: 2, Absolute: 3 };

const opcodes = {};
const define = (names, flags, cycles) => { for (const name of names.split(' ')) opcodes[name] = { flags, cycles }; };

define('LDA LDX LDY AND ORA EOR', 'NZ', { Immediate: 2, 'Zero page': 3, Absolute: 4 });
define('CMP CPX CPY', 'NZC', { Immediate: 2, 'Zero page': 3, Absolute: 4 });
define('ADC SBC', 'NZCV', { Immediate: 2, 'Zero page': 3, Absolute: 4 });
define('STA STX STY', '', { 'Zero page': 3, Absolute: 4 });
define('BIT', 'NZV', { 'Zero page': 3, Absolute: 4 });
define('INC DEC', 'NZ', { 'Zero page': 5, Absolute: 6 });
define('ASL LSR ROL ROR', 'NZC', { 'Zero page': 5, Absolute: 6 });
define('JMP', '', { Absolute: 3 });
define('JSR', '', { Absolute: 6 });
define('INX INY DEX DEY TAX TAY TXA TYA TSX', 'NZ', { Implied: 2 });
define('TXS NOP', '', { Implied: 2 });
define('CLC SEC', 'C', { Implied: 2 });
define('CLI SEI', 'I', { Implied: 2 });
define('CLD SED', 'D', { Implied: 2 });
define('CLV', 'V', { Implied: 2 });
define('PHA PHP', '', { Implied: 3 });
define('PLA', 'NZ', { Implied: 4 });
define('PLP', 'NZCIDV', { Implied: 4 });
define('RTI', 'NZCIDV', { Implied: 6 });
define('RTS', '', { Implied: 6 });
define('BRK', 'I', { Implied: 7 });
define('BCC BCS BEQ BNE BMI BPL BVC BVS', '', { Relative: 2 });

export { opcodes };

// Returns a list of problems with one entry from data/instructions.js. Empty means it is right.
export function instructionProblems({ title, flags, forms }) {
  const official = opcodes[title];
  if (!official) return [`${title} is not an official 6510 instruction in a supported addressing mode`];
  const problems = [];
  const sorted = (letters) => [...letters].sort().join(' ') || 'none';
  if (sorted(Object.keys(flags)) !== sorted(official.flags)) {
    problems.push(`${title} changes these flags: ${sorted(official.flags)}. The entry lists: ${sorted(Object.keys(flags))}`);
  }
  for (const form of forms) {
    const cycles = official.cycles[form.mode];
    if (!cycles) {
      problems.push(`${title} has no "${form.mode}" form that the site supports. Supported here: ${Object.keys(official.cycles).join(', ')}`);
      continue;
    }
    if (form.bytes !== modeSizes[form.mode]) problems.push(`${title} ${form.mode} is ${modeSizes[form.mode]} bytes, not ${form.bytes}`);
    if (form.cycles !== cycles) problems.push(`${title} ${form.mode} takes ${cycles} cycles, not ${form.cycles}`);
    const taken = form.mode === 'Relative' ? 3 : undefined;
    if (form.cyclesTaken !== taken) problems.push(`${title} ${form.mode}: cyclesTaken should be ${taken ?? 'left out'}`);
  }
  return problems;
}
