// "strip" draws one raster line of border colour: cycles per pass, and the first colour written.
window.C64 = window.C64 || {};

C64.examples = [
  { id: 'example-black-screen', title: 'Black border and background',
    summary: 'Loads one value, then stores it in two places.',
    code: 'lda #$00\nsta $d020\nsta $d021\nrts',
    points: [
      'STA does not change A, so there is no need to load the zero twice.',
    ] },
  { id: 'example-counted-loop', title: 'Counted colour loop',
    summary: 'Writes each of the 16 colours to the border once, then stops.',
    code: 'ldx #$00\nloop:\n    stx $d020\n    inx\n    cpx #$10\n    bne loop\n    rts',
    points: [
      'X is both the loop counter and the colour.',
      'CPX sets the zero flag only when X reaches `$10` (16). Until then BNE goes back to `loop`.',
      'X is compared after it is increased, so `$10` is never stored. The last colour written is `$0F`, light grey, and the border stays that colour.',
      'The whole routine takes 183 cycles, less than three raster lines. Run once, it is over far too quickly to see each colour.',
    ],
    strip: { cyclesPerPass: 11, firstColour: 0 } },
  { id: 'example-endless-loop', title: 'Endless border loop',
    summary: 'Adds one to the border colour for ever.',
    code: 'loop:\n    inc $d020\n    jmp loop',
    points: [
      'INC changes `$D020` directly, so A, X and Y are left alone.',
      'After colour 15 the visible colour goes back to 0, because the VIC-II uses only the lower four bits.',
      'JMP has no condition, so nothing after it runs. You need to reset the machine, or press Run/Stop and Restore, to get out.',
      'Because it keeps running while the picture is drawn, you see many short bands of colour. Seven passes take exactly 63 cycles, the length of one raster line.',
    ],
    strip: { cyclesPerPass: 9, firstColour: 15 } },
  { id: 'example-comparison', title: 'Counted loop or endless loop?',
    summary: 'Both change the border colour repeatedly. The counted loop controls exactly which colours appear and when to stop. The endless loop is smaller and faster, but gives up that control.',
    table: {
      columns: ['', 'Counted loop', 'Endless loop'],
      rows: [
        ['Colour comes from', 'X, starting at a known `$00`', '`$D020`, starting at whatever colour is already there'],
        ['Registers changed', 'X', 'None'],
        ['How it repeats', 'BNE, while X is not `$10`', 'JMP, always'],
        ['How it ends', 'After 16 passes, with RTS', 'It does not'],
        ['Cycles per pass', '11, or 10 on the last', '9'],
        ['Size', '11 bytes', '6 bytes'],
        ['Use it when', 'You need a set number of steps, or code that runs afterwards', 'You want a quick effect and nothing else needs to run'],
      ],
    } },
];
