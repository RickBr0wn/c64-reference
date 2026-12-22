// "value" is the number you store. "rgb" is the Pepto PAL approximation.
window.C64 = window.C64 || {};

C64.colours = [
  { value: 0, title: 'Black', rgb: '#000000' },
  { value: 1, title: 'White', rgb: '#FFFFFF' },
  { value: 2, title: 'Red', rgb: '#68372B' },
  { value: 3, title: 'Cyan', rgb: '#70A4B2' },
  { value: 4, title: 'Purple', rgb: '#6F3D86' },
  { value: 5, title: 'Green', rgb: '#588D43' },
  { value: 6, title: 'Blue', rgb: '#352879' },
  { value: 7, title: 'Yellow', rgb: '#B8C76F' },
  { value: 8, title: 'Orange', rgb: '#6F4F25' },
  { value: 9, title: 'Brown', rgb: '#433900' },
  { value: 10, title: 'Light red', rgb: '#9A6759' },
  { value: 11, title: 'Dark grey', rgb: '#444444' },
  { value: 12, title: 'Grey', rgb: '#6C6C6C' },
  { value: 13, title: 'Light green', rgb: '#9AD284' },
  { value: 14, title: 'Light blue', rgb: '#6C5EB5' },
  { value: 15, title: 'Light grey', rgb: '#959595' },
].map((colour) => {
  const hex = '$' + colour.value.toString(16).toUpperCase().padStart(2, '0');
  return { ...colour, id: `colour-${colour.value}`, hex, summary: `Colour ${hex}, decimal ${colour.value}.` };
});
