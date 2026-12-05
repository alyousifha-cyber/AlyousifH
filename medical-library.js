(() => {
  const buttons = [...document.querySelectorAll('[data-library-filter]')];
  const groups = [...document.querySelectorAll('[data-library-group]')];
  const status = document.getElementById('library-status');
  if (!buttons.length || !groups.length) return;
  function select(key) {
    if (key !== 'all' && !groups.some(g => g.dataset.libraryGroup === key)) return;
    let count = 0;
    groups.forEach(group => {
      group.hidden = key !== 'all' && group.dataset.libraryGroup !== key;
      if (!group.hidden) count += group.querySelectorAll('.science-card').length;
    });
    document.querySelectorAll('.library-tier').forEach(tier => { tier.hidden = ![...tier.querySelectorAll('[data-library-group]')].some(g => !g.hidden); });
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.libraryFilter === key)));
    const chosen = buttons.find(button => button.dataset.libraryFilter === key);
    const label = count === 1 ? 'دليل واحد' : count === 2 ? 'دليلان' : count <= 10 ? `${count} أدلة` : `${count} دليلًا`;
    status.textContent = `${chosen.textContent.trim()} — ${label}.`;
  }
  buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.libraryFilter)));
  function followHash() {
    const group = groups.find(g => `#${g.id}` === location.hash);
    if (group) select(group.dataset.libraryGroup);
    else if (location.hash === '#science') select(window.matchMedia('(max-width: 620px)').matches ? 'joints' : 'all');
    else if (!location.hash && window.matchMedia('(max-width: 620px)').matches) select('joints');
  }
  window.addEventListener('hashchange', followHash);
  followHash();
})();
