window.C64 = window.C64 || {};

C64.pal = { clockHz: 985248, cyclesPerLine: 63, linesPerFrame: 312 };

C64.timing = [
  { id: 'time-clock', title: 'Clock speed', value: '985,248 cycles per second',
    summary: 'Just under 1 MHz, so one cycle lasts about 1.015 microseconds (millionths of a second).' },
  { id: 'time-line', title: 'One raster line', value: '63 cycles',
    summary: 'The television picture is drawn as horizontal lines, from top to bottom. Each one is called a raster line.' },
  { id: 'time-pixels', title: 'One cycle on screen', value: '8 pixels',
    summary: 'The beam drawing the picture moves 8 pixels to the right during each cycle, so an 11-cycle loop covers 88 pixels.' },
  { id: 'time-lines', title: 'Lines in a frame', value: '312 lines',
    summary: 'This includes lines above and below the visible picture.' },
  { id: 'time-frame', title: 'One frame', value: '19,656 cycles',
    summary: '63 cycles multiplied by 312 lines. This is all the processor time you have for each complete picture.' },
  { id: 'time-rate', title: 'Frame rate', value: 'About 50.12 frames per second',
    summary: '985,248 cycles divided by 19,656. A frame lasts just under 20 milliseconds.' },
];
