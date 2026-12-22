// Turns data into page elements. One renderer for each collection a section can show.
(function () {
  const C64 = (window.C64 = window.C64 || {});

  // el('p', { class: 'note' }, 'text', node, ...)
  function el(tag, attributes = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    node.append(...children.filter((child) => child !== null && child !== undefined));
    return node;
  }

  // Plain text, with anything in `backticks` shown as code.
  function rich(text) {
    const fragment = document.createDocumentFragment();
    text.split('`').forEach((part, i) => fragment.append(i % 2 ? el('code', {}, part) : part));
    return fragment;
  }

  const para = (text, attributes) => el('p', attributes, rich(text));

  const list = (points) => el('ul', { class: 'points' }, ...points.map((point) => el('li', {}, rich(point))));

  function heading(item) {
    return el('h3', {}, item.title, item.name ? el('span', { class: 'name' }, ' ', item.name) : null);
  }

  function table(columns, rows, label) {
    const cell = (tag, content, attributes) => el(tag, attributes, typeof content === 'string' ? rich(content) : content);
    return el('div', { class: 'table-wrap', tabindex: '0', role: 'region', 'aria-label': label },
      el('table', {},
        el('thead', {}, el('tr', {}, ...columns.map((c) => (c ? cell('th', c, { scope: 'col' }) : el('td'))))),
        el('tbody', {}, ...rows.map((row) => el('tr', {}, ...row.map((c, i) => cell(i ? 'td' : 'th', c, i ? {} : { scope: 'row' })))))));
  }

  const highlight = (line) => C64.asm.tokenise(line).map((t) => (t.type === 'plain' ? t.text : el('span', { class: `asm-${t.type}` }, t.text)));

  const inlineAsm = (line) => el('code', { class: 'asm' }, ...highlight(line));

  const cycleText = (form) => (form.cyclesTaken ? `${form.cycles} or ${form.cyclesTaken}` : String(form.cycles));

  function copyButton(getText) {
    const button = el('button', { type: 'button', class: 'copy' }, 'Copy');
    button.setAttribute('aria-live', 'polite');
    let timer;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(getText());
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Copy blocked: select the code instead';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { button.textContent = 'Copy'; }, 2000);
    });
    return button;
  }

  // Cycle counts come from the instruction data, and are left out of copied or selected text.
  function codeBlock(source) {
    const lines = source.split('\n').map((line) => {
      const form = C64.asm.findForm(line);
      const row = el('span', { class: 'line' }, ...highlight(line), '\n');
      if (form) row.dataset.cycles = form.cyclesTaken ? `${form.cycles}/${form.cyclesTaken}` : form.cycles;
      return row;
    });
    return el('div', { class: 'code' },
      el('div', { class: 'code-bar' }, el('span', {}, 'Cycles'), copyButton(() => source)),
      el('pre', { tabindex: '0', 'aria-label': 'Assembly code' }, el('code', { class: 'asm' }, ...lines)));
  }

  // One raster line of border colour, drawn to scale from the length of each loop pass.
  function rasterStrip({ cyclesPerPass, firstColour }) {
    const total = C64.pal.cyclesPerLine;
    const bands = [];
    for (let start = 0, i = 0; start < total; start += cyclesPerPass, i++) {
      const cycles = Math.min(cyclesPerPass, total - start);
      const colour = C64.colours[(firstColour + i) % 16];
      const band = el('span', { title: `${colour.title}, ${cycles} cycles` });
      band.style.flexGrow = cycles;
      band.style.backgroundColor = colour.rgb;
      bands.push(band);
    }
    return el('figure', { class: 'strip' },
      el('div', { class: 'strip-line', role: 'img', 'aria-label': `${bands.length} bands of colour across ${total} cycles` }, ...bands),
      el('figcaption', {}, `Border colour over ${total} cycles, the time taken to draw one raster line, starting from the first colour change. Each full band is ${cyclesPerPass} cycles wide. Part of a real line is hidden beyond the edges of the screen.`));
  }

  const colourSwatch = (colour) => {
    const swatch = el('span', { class: 'chip', 'aria-hidden': 'true' });
    swatch.style.backgroundColor = colour.rgb;
    return swatch;
  };

  const entry = (item, ...children) => el('article', { id: item.id, class: 'entry', tabindex: '-1' }, ...children);

  const each = (render) => (items) => items.map(render);

  const renderers = {
    registers: each((r) => entry(r, heading(r), para(r.summary),
      el('dl', { class: 'facts' },
        el('dt', {}, 'Size'), el('dd', {}, `${r.bits} bits`),
        el('dt', {}, 'Holds'), el('dd', {}, r.range),
        el('dt', {}, 'Used by'), el('dd', {}, r.usedBy.join(', '))))),

    instructions: each((ins) => {
      const flags = Object.entries(ins.flags);
      return entry(ins, heading(ins), para(ins.summary),
        table(['Syntax', 'Mode', 'Bytes', 'Cycles'],
          ins.forms.map((f) => [inlineAsm(f.syntax), f.mode, String(f.bytes), cycleText(f)]), `${ins.title} forms`),
        ins.note ? para(ins.note, { class: 'note' }) : null,
        flags.length
          ? el('div', {}, el('p', { class: 'flags-label' }, 'Flags changed'),
            el('dl', { class: 'flags' }, ...flags.flatMap(([flag, meaning]) => [el('dt', {}, flag), el('dd', {}, meaning)])))
          : el('p', { class: 'note' }, 'Flags changed: none'));
    }),

    flags: each((f) => entry(f, heading(f), para(f.summary), list(f.points), f.code ? codeBlock(f.code) : null)),

    addressing: each((m) => entry(m, heading(m), para(m.summary), el('p', {}, inlineAsm(m.syntax)), para(m.detail))),

    hardware: each((h) => {
      const colour = C64.colours[h.defaultColour];
      return entry(h, heading(h), para(h.summary),
        el('dl', { class: 'facts' },
          el('dt', {}, 'Decimal'), el('dd', {}, String(h.decimal)),
          ...(colour ? [el('dt', {}, 'At power-on'), el('dd', {}, colourSwatch(colour), `${colour.title} (${colour.hex})`)] : [])),
        h.detail ? para(h.detail) : null);
    }),

    colours: (items) => [C64.palette(items, { el, codeBlock })],

    timing: (items) => [el('div', { class: 'timing' }, ...items.map((t) => entry(t,
      el('h3', {}, t.title), el('p', { class: 'value' }, t.value), para(t.summary))))],

    examples: each((x) => entry(x, heading(x), para(x.summary),
      x.code ? codeBlock(x.code) : null,
      x.strip ? rasterStrip(x.strip) : null,
      x.points ? list(x.points) : null,
      x.table ? table(x.table.columns, x.table.rows, x.title) : null)),
  };

  function renderSection(section) {
    return el('section', { id: section.id, 'aria-labelledby': `${section.id}-title`, tabindex: '-1' },
      el('h2', { id: `${section.id}-title` }, section.title),
      ...section.intro.map((text) => para(text)),
      ...renderers[section.shows](C64.itemsFor(section)));
  }

  C64.render = { el, rich, renderSection, collections: Object.keys(renderers) };
})();
