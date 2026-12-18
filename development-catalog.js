/* Development catalogue search and affordances. The full catalogue remains usable without JavaScript. */
(() => {
  const input = document.getElementById('serviceSearch');
  const clear = document.getElementById('clearSearch');
  const status = document.getElementById('serviceResults');
  const cards = [...document.querySelectorAll('[data-service-card]')];
  const pillars = [...document.querySelectorAll('[data-pillar]')];
  const emptyWrap = document.createElement('div');
  emptyWrap.className = 'wrap';
  emptyWrap.innerHTML = '<div class="dev-empty-results" hidden><b>No matching development services yet.</b><span>Try a broader term, a service family or a technology name.</span></div>';
  const emptyState = emptyWrap.firstElementChild;
  const catalog = document.querySelector('.dev-catalog-intro');
  if (catalog) catalog.insertAdjacentElement('afterend', emptyWrap);

  let initialOpenStates = null;
  const normalize = value => String(value || '').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
  const hasQuery = (value, query) => {
    const haystack = normalize(value);
    if (!query) return true;
    if (/\s/.test(query)) return haystack.includes(query) || query.split(' ').every(part => hasQuery(haystack, part));
    const word = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const compactHaystack = haystack.replace(/-/g, '');
    const compactWord = query.replace(/-/g, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${word}`).test(haystack) ||
      new RegExp(`(^|[^a-z0-9])${compactWord}`).test(compactHaystack);
  };

  function updateSearch() {
    if (!input || !status) return;
    const rawQuery = input.value.trim();
    const query = normalize(rawQuery);
    clear && (clear.hidden = !query);
    if (query && !initialOpenStates) {
      initialOpenStates = new Map(cards.map(card => [card, card.open]));
    }

    let count = 0;
    cards.forEach(card => {
      const matches = !query || hasQuery(card.dataset.search || card.textContent, query);
      card.hidden = !matches;
      if (matches) {
        count += 1;
        if (query && hasQuery(card.dataset.includes || '', query)) card.open = true;
        else if (initialOpenStates) card.open = initialOpenStates.get(card) || false;
      }
    });

    pillars.forEach(pillar => {
      pillar.hidden = !!query && !pillar.querySelector('[data-service-card]:not([hidden])');
    });
    if (emptyState) emptyState.hidden = !query || count > 0;

    if (!query) {
      status.textContent = 'Showing all 36 service families across 7 areas.';
      if (initialOpenStates) {
        cards.forEach(card => { card.open = initialOpenStates.get(card) || false; });
        initialOpenStates = null;
      }
    } else if (count === 0) {
      status.textContent = `No service families match “${rawQuery}”. Try a different term.`;
    } else {
      status.textContent = `${count} service ${count === 1 ? 'family matches' : 'families match'} “${rawQuery}”.`;
    }
  }

  if (input) {
    input.addEventListener('input', updateSearch);
    input.addEventListener('keydown', event => {
      if (event.key === 'Escape' && input.value) {
        input.value = '';
        updateSearch();
      }
    });
  }
  clear?.addEventListener('click', () => {
    input.value = '';
    updateSearch();
    input.focus();
  });

  // Spotlight pathway links open the matching family card before the browser scrolls to it.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#svc-"]');
    if (!link) return;
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (target?.matches('[data-service-card]')) target.open = true;
  });

  if (location.hash.startsWith('#svc-')) {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target?.matches('[data-service-card]')) target.open = true;
  }
})();
