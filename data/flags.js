window.C64 = window.C64 || {};

C64.flags = [
  { id: 'flag-z', title: 'Zero flag', name: 'Z',
    summary: 'Set (1) when the last result was zero. Cleared (0) when it was anything else.',
    points: [
      'Loading, counting and comparing all update it. Storing, branching and jumping leave it alone.',
      'After a comparison, set means the two values were equal, because subtracting equal numbers gives zero.',
      'BEQ branches when it is set. BNE branches when it is clear.',
      'DEX sets it on reaching zero, so a loop that counts down to zero does not need a CPX:',
    ],
    code: 'ldx #$05\nloop:\n    dex\n    bne loop\n    rts' },
];
