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
    else if (location.hash === '#science') select('all');
  }
  window.addEventListener('hashchange', followHash);
  followHash();
})();

(() => {
 const input=document.getElementById('library-search');
 if(!input)return;
 const groups=[...document.querySelectorAll('details.library-group')];
 const status=document.getElementById('library-status');
 const normalize=s=>s.normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ـ/g,'').toLowerCase().trim();
 const aliases = {
   '/knee-osteoarthritis': 'ألم الركبة وجع الركبة آلام الركبة احتكاك الركبة',
   '/patellofemoral-pain': 'ألم الركبة وجع الركبة آلام الركبة ألم الصابونة',
   '/hip-fracture': 'كسر الورك',
   '/tennis-elbow': 'ألم الكوع',
   '/low-back-pain': 'ألم الظهر الديسك'
 };
 const cards = groups.map(group => ({
   group,
   entries: [...group.querySelectorAll('.science-card,.library-hub')].map(card => ({
     card,
     text: normalize([card.textContent, aliases[card.getAttribute('href')] || ''].join(' '))
   }))
 }));
 function filter() {
   const terms = normalize(input.value).split(/\s+/).filter(Boolean);
   let count = 0;
   for (const {group, entries} of cards) {
     let visible = 0;
     for (const {card, text} of entries) {
       card.hidden = !terms.every(term => text.includes(term));
       if (!card.hidden) visible++;
     }
     group.hidden = visible === 0;
     group.open = terms.length > 0 && visible > 0;
     count += visible;
   }
   document.querySelectorAll('.library-tier').forEach(tier => {
     tier.hidden = ![...tier.querySelectorAll('details')].some(group => !group.hidden);
   });
   status.textContent = terms.length ? (count ? count+' نتيجة' : 'لا توجد نتائج. جرّب كلمة أخرى.') : 'اختر القسم المناسب لك.';
 }
 input.addEventListener('input',filter);filter();
 function hash(){const g=groups.find(g=>'#'+g.id===location.hash);if(g){input.value='';filter();g.open=true;g.scrollIntoView();}}
 window.addEventListener('hashchange',hash);hash();
})();
