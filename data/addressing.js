window.C64 = window.C64 || {};

C64.addressing = [
  { id: 'mode-immediate', title: 'Immediate', syntax: 'lda #$05',
    summary: 'The value is written in the instruction itself. The `#` means "this number".',
    detail: 'Loads the number 5. Leaving out the `#` is an easy mistake to make: `lda $05` loads whatever is stored at address `$05`.' },
  { id: 'mode-zero-page', title: 'Zero page', syntax: 'lda $fb',
    summary: 'The value is at an address from `$00` to `$FF`, the first 256 bytes of memory.',
    detail: 'The address fits in one byte, so the instruction is one byte shorter and one cycle faster than absolute. BASIC and the KERNAL, the C64\'s built-in system code, use most of zero page. `$FB` to `$FE` are free for your own programs.' },
  { id: 'mode-absolute', title: 'Absolute', syntax: 'lda $d020',
    summary: 'The value is at a full two-byte address, anywhere from `$0000` to `$FFFF`.',
    detail: 'Needed for anything outside zero page, including the VIC-II.' },
];
