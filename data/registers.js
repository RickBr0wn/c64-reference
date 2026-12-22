window.C64 = window.C64 || {};

C64.registers = [
  { id: 'reg-a', title: 'A', name: 'Accumulator', bits: 8, range: '$00 to $FF (0 to 255)',
    summary: 'The general-purpose register, used for moving values around and comparing them.',
    usedBy: ['LDA', 'STA', 'CMP'] },
  { id: 'reg-x', title: 'X', name: 'Index register', bits: 8, range: '$00 to $FF (0 to 255)',
    summary: 'A good choice for loop counters, because it has its own add-one and subtract-one instructions.',
    usedBy: ['LDX', 'STX', 'INX', 'DEX', 'CPX'] },
  { id: 'reg-y', title: 'Y', name: 'Index register', bits: 8, range: '$00 to $FF (0 to 255)',
    summary: 'Works like X for loading, storing, counting and comparing. Useful as a second counter.',
    usedBy: ['LDY', 'STY', 'INY', 'DEY', 'CPY'] },
];
