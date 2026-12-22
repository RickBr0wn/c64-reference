// Puts the page together: content, sidebar, search and changelog.
(function () {
  const C64 = window.C64;
  const { el, rich, renderSection } = C64.render;
  const $ = (id) => document.getElementById(id);

  const formatDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  // Content
  $('content').append(...C64.sections.map(renderSection),
    el('section', { id: 'changelog', 'aria-labelledby': 'changelog-title', tabindex: '-1' },
      el('h2', { id: 'changelog-title' }, 'Changelog'),
      ...C64.changelog.map((release) => el('div', { class: 'release' },
        el('h3', {}, el('time', { datetime: release.date }, formatDate(release.date))),
        el('ul', { class: 'points' }, ...release.changes.map((change) => el('li', {}, rich(change))))))));

  const updated = C64.changelog[0].date;
  $('updated').append('Last updated ', el('time', { datetime: updated }, formatDate(updated)));

  // Sidebar
  const links = new Map([...C64.sections, { id: 'changelog', title: 'Changelog' }]
    .map((section) => [section.id, el('a', { href: `#${section.id}` }, section.title)]));
  $('nav-list').append(...[...links.values()].map((link) => el('li', {}, link)));

  const menu = $('menu');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  }
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  $('nav-list').addEventListener('click', () => { setMenu(false); clearSearch(); });

  // Highlight the section being read: the last one whose top has passed the upper part of the window.
  const sections = [...links.keys()].map($);
  function markCurrent() {
    if ($('content').hidden) return;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const passed = sections.filter((s) => s.getBoundingClientRect().top < window.innerHeight * 0.3);
    const current = atEnd ? sections.at(-1) : passed.at(-1);
    links.forEach((link, id) => {
      if (current && id === current.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  let queued = false;
  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; markCurrent(); });
  }, { passive: true });

  // Search
  const index = C64.search.buildIndex();
  const box = $('search');
  const results = $('results');

  function showSearch() {
    const query = box.value.trim();
    const searching = query !== '';
    $('content').hidden = searching;
    results.hidden = !searching;
    if (!searching) { $('result-count').textContent = ''; markCurrent(); return; }
    links.forEach((link) => link.removeAttribute('aria-current'));
    const found = C64.search.search(index, query);
    $('result-count').textContent = found.length === 1 ? '1 result' : `${found.length} results`;
    $('result-list').replaceChildren(...found.map((item) => el('li', {},
      el('a', { href: `#${item.id}` },
        el('strong', {}, item.title), item.name ? ` ${item.name}` : '',
        el('span', { class: 'result-section' }, item.sectionTitle),
        el('span', { class: 'result-summary' }, rich(item.summary))))));
    $('no-results').hidden = found.length > 0;
    window.scrollTo(0, 0);
  }

  function clearSearch() {
    if (!box.value) return;
    box.value = '';
    showSearch();
  }

  function goTo(id) {
    const target = $(id);
    if (!target) return;
    target.scrollIntoView();
    target.focus({ preventScroll: true });
    markCurrent();
  }

  box.addEventListener('input', showSearch);
  $('search-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const first = $('result-list').querySelector('a');
    if (box.value.trim() && first) first.click();
  });
  $('result-list').addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const id = link.hash.slice(1);
    clearSearch();
    setMenu(false);
    history.pushState(null, '', `#${id}`);
    goTo(id);
  });
  addEventListener('keydown', (event) => {
    if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey && !event.target.closest('input, textarea')) {
      event.preventDefault();
      box.focus();
    } else if (event.key === 'Escape') {
      clearSearch();
      setMenu(false);
    }
  });
  addEventListener('popstate', () => { clearSearch(); goTo(location.hash.slice(1)); });

  // The content did not exist when the browser first looked for the #link target.
  if (location.hash) goTo(location.hash.slice(1));
  markCurrent();
})();
