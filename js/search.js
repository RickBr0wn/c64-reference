// Builds the search index from the data, so anything added there is searchable.
(function () {
  const C64 = (window.C64 = window.C64 || {});

  // The items a section displays.
  C64.itemsFor = function (section) {
    return C64[section.shows].filter((item) => !item.section || item.section === section.id);
  };

  // Every string and number inside a value, however deeply nested.
  function allText(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return Object.values(value).map(allText).join(' ');
    return String(value);
  }

  const normalise = (text) => text.toLowerCase().replace(/[`,]/g, '').replace(/-/g, ' ').replace(/\bcolor/g, 'colour');

  function entry(id, title, name, summary, sectionTitle, source) {
    return {
      id, title, name, summary, sectionTitle,
      find: { title: normalise(title), name: normalise(name), summary: normalise(summary), all: normalise(sectionTitle + ' ' + allText(source)) },
    };
  }

  function buildIndex() {
    return C64.sections.flatMap((section) => [
      entry(section.id, section.title, '', section.intro[0], 'Section', section),
      ...C64.itemsFor(section).map((item) => entry(item.id, item.title, item.name || '', item.summary, section.title, item)),
    ]);
  }

  // True when a word in the text starts with the term, so "inc" does not match "since".
  function startsWord(text, term) {
    for (let at = text.indexOf(term); at >= 0; at = text.indexOf(term, at + 1)) {
      if (at === 0 || !/[a-z0-9]/.test(text[at - 1])) return true;
    }
    return false;
  }

  function score(find, term) {
    if (find.title === term) return 100;
    if (startsWord(find.title, term)) return 50;
    if (startsWord(find.name, term)) return 30;
    if (startsWord(find.summary, term)) return 10;
    return startsWord(find.all, term) ? 3 : 0;
  }

  // Every word typed must match. Best matches first, otherwise page order.
  function search(index, query) {
    const phrase = normalise(query).trim();
    const terms = phrase.split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return index
      .map((item) => {
        const scores = terms.map((term) => score(item.find, term));
        const total = scores.includes(0) ? 0 : scores.reduce((a, b) => a + b, 0);
        return { item, total: total && item.find.title === phrase ? total + 200 : total };
      })
      .filter((result) => result.total > 0)
      .sort((a, b) => b.total - a.total)
      .map((result) => result.item);
  }

  C64.search = { buildIndex, search };
})();
