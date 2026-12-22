// The page, top to bottom. The sidebar and search are built from this list.
// "shows" names the collection to display. Items appear in a section when their
// "section" matches its id. Collections with only one home can leave "section" out.
window.C64 = window.C64 || {};

C64.sections = [
  {
    id: 'registers', title: 'CPU registers', shows: 'registers',
    intro: [
      'A register is a tiny store inside the processor itself. You will use three of them constantly: A, X and Y. Each is eight bits wide, so it holds one whole number from `$00` to `$FF` (0 to 255).',
      'There is no room for a bigger number. Counting up from `$FF` wraps round to `$00`, and counting down from `$00` wraps round to `$FF`. A `$` in front of a number means it is written in hexadecimal.',
    ],
  },
  {
    id: 'loading-storing', title: 'Loading and storing', shows: 'instructions',
    intro: ['Loading copies a value into a register. Storing copies a register out to memory. Both are copies: the original stays where it was.'],
  },
  {
    id: 'counting', title: 'Counting', shows: 'instructions',
    intro: ['These add or subtract exactly one. INX, DEX, INY and DEY work on a register. INC and DEC work directly on a byte in memory, which takes longer. There is no version of INC or DEC for A on the 6510.'],
  },
  {
    id: 'comparisons', title: 'Comparisons', shows: 'instructions',
    intro: ['A comparison subtracts a value from a register, throws the answer away and keeps only the flags. The register does not change. Follow it with a branch to act on the result.'],
  },
  {
    id: 'branching', title: 'Branching and jumping', shows: 'instructions',
    intro: ['The processor normally runs instructions in order. These change where it goes next. BNE and BEQ decide by looking at the zero flag. JMP and RTS always go.'],
  },
  {
    id: 'flags', title: 'Processor flags', shows: 'flags',
    intro: ['A flag is a single bit that records something about the last result. Several instructions set flags as a side effect, and branches read them. This page concentrates on the zero flag. N (negative) and C (carry) are listed against instructions for completeness, and will get their own entries later.'],
  },
  {
    id: 'addressing', title: 'Addressing modes', shows: 'addressing',
    intro: [
      'The addressing mode is how an instruction finds the value it works on. You choose it by how you write the operand, the part after the instruction name.',
      'The instruction tables use two more names. Implied means there is no operand, as in `inx`. Relative is how branches store their target: as a short distance from the next instruction, up to 127 bytes forwards or 128 back. The assembler works that out from your label.',
    ],
  },
  {
    id: 'hardware', title: 'VIC-II addresses', shows: 'hardware',
    intro: ['The VIC-II is the C64 graphics chip. Its controls appear as memory addresses, so you change the screen by storing a value, just as you would store to ordinary memory.'],
  },
  {
    id: 'colours', title: 'Colour palette', shows: 'colours',
    intro: ['The C64 has 16 fixed colours, numbered 0 to 15. The swatches are approximations based on the widely used Pepto PAL palette. A real C64 varies with its video chip and television.'],
  },
  {
    id: 'timing', title: 'Clock cycles and PAL timing', shows: 'timing',
    intro: [
      'A clock cycle is one tick of the processor, and every instruction takes a known number of them. Counting cycles tells you how long code takes, and where the screen has been drawn to while it runs.',
      'These are figures for a PAL C64, the version sold in the UK and most of Europe. They count processor time only. The VIC-II sometimes pauses the processor to fetch screen data, and interrupts take time too, so real code can take longer.',
    ],
  },
  {
    id: 'examples', title: 'Practical examples', shows: 'examples',
    intro: ['The numbers beside each line are its clock cycles. A branch shows two: not taken, then taken. Unless noted, totals ignore interrupts and VIC-II pauses.'],
  },
];
