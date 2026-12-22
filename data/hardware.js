window.C64 = window.C64 || {};

C64.hardware = [
  { id: 'd020', title: '$D020', decimal: 53280, name: 'Border colour', defaultColour: 14,
    summary: 'Sets the colour of the border around the screen.',
    detail: 'Only the lower four bits matter, so `$00` to `$0F` cover all 16 colours and `$10` looks the same as `$00`.' },
  { id: 'd021', title: '$D021', decimal: 53281, name: 'Background colour', defaultColour: 6,
    summary: 'Sets the colour behind the text, inside the border.',
    detail: 'It uses the lower four bits in the same way as `$D020`.' },
];
