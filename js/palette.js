// The palette: click a colour to try it as border or background, and get the code for it.
(function () {
  const C64 = (window.C64 = window.C64 || {});

  C64.palette = function (colours, { el, codeBlock }) {
    const registers = C64.hardware.filter((h) => h.id === 'd020' || h.id === 'd021');
    const chosen = Object.fromEntries(registers.map((h) => [h.id, h.defaultColour]));
    let target = 'd020';

    const screenText = el('span', {}, 'READY.');
    const screen = el('div', { class: 'mini-screen', role: 'img' }, el('div', {}, screenText));
    const code = el('div');

    const targets = el('fieldset', { class: 'targets' }, el('legend', {}, 'Clicking a colour sets the'),
      ...registers.map((h) => {
        const input = el('input', { type: 'radio', name: 'palette-target', value: h.id });
        input.checked = h.id === target;
        input.addEventListener('change', () => { target = h.id; update(); });
        return el('label', {}, input, ` ${h.name.replace(' colour', '').toLowerCase()} (${h.title})`);
      }));

    const buttons = colours.map((colour) => {
      const button = el('button', { type: 'button', id: colour.id, class: 'swatch' },
        el('span', { class: 'swatch-colour' }),
        el('span', { class: 'swatch-name' }, colour.title),
        el('span', { class: 'swatch-values' }, `${colour.hex}, decimal ${colour.value}`),
        el('span', { class: 'swatch-values' }, colour.rgb));
      button.firstChild.style.backgroundColor = colour.rgb;
      button.addEventListener('click', () => { chosen[target] = colour.value; update(); });
      return button;
    });

    function update() {
      const border = colours[chosen.d020];
      const background = colours[chosen.d021];
      screen.style.backgroundColor = border.rgb;
      screen.firstChild.style.backgroundColor = background.rgb;
      screenText.style.color = colours[background.value === 14 ? 6 : 14].rgb;
      screen.setAttribute('aria-label', `Preview: ${border.title} border, ${background.title} background`);
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(chosen[target] === i)));
      code.replaceChildren(codeBlock(border === background
        ? `lda #${border.hex.toLowerCase()}\nsta $d020\nsta $d021`
        : `lda #${border.hex.toLowerCase()}\nsta $d020\nlda #${background.hex.toLowerCase()}\nsta $d021`));
    }
    update();

    return el('div', { class: 'palette' },
      targets,
      el('div', { class: 'swatches' }, ...buttons),
      el('div', { class: 'palette-result' }, screen, code));
  };
})();
