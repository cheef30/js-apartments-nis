(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // header solid on scroll + floating WhatsApp
  const bar = $('.bar'), fab = $('.fab'), hero = $('.hero');
  const onScroll = () => {
    bar.classList.toggle('solid', window.scrollY > hero.offsetHeight - 80);
    fab.classList.toggle('on', window.scrollY > hero.offsetHeight * .8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // language
  let lang = 'sr';
  let saved = null;
  try { saved = localStorage.getItem('js-lang'); } catch (e) {}
  lang = saved || (/^(sr|hr|bs|me|mk|sl)/i.test(navigator.language || 'sr') ? 'sr' : 'en');
  const setLang = (l) => {
    lang = l;
    document.documentElement.lang = l;
    $$('[data-sr]').forEach(el => { el.textContent = el.dataset[l]; });
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    try { localStorage.setItem('js-lang', l); } catch (e) {}
  };
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  if (lang !== 'sr') setLang(lang);

  // dates: min today, checkout after checkin
  const f = $('#bookForm');
  const today = new Date(); const iso = d => d.toISOString().slice(0, 10);
  f.in.min = iso(today);
  f.in.addEventListener('change', () => {
    if (!f.in.value) return;
    const n = new Date(f.in.value); n.setDate(n.getDate() + 1);
    f.out.min = iso(n);
    if (!f.out.value || f.out.value <= f.in.value) f.out.value = iso(n);
  });
  const fmt = v => v.split('-').reverse().join('.') + '.';
  f.addEventListener('submit', e => {
    e.preventDefault();
    const err = $('#formErr');
    if (!f.in.value || !f.out.value || f.out.value <= f.in.value) { err.hidden = false; return; }
    err.hidden = true;
    const nights = Math.round((new Date(f.out.value) - new Date(f.in.value)) / 864e5);
    const t = lang === 'en'
      ? `Hello! I would like to book at J&S Apartments.\nCheck-in: ${fmt(f.in.value)}\nCheck-out: ${fmt(f.out.value)} (${nights} ${nights === 1 ? 'night' : 'nights'})\nGuests: ${f.guests.value}` + (f.name.value ? `\nName: ${f.name.value}` : '') + (f.note.value ? `\nNote: ${f.note.value}` : '')
      : `Dobar dan! Zanima me smeštaj u J&S Apartments.\nDolazak: ${fmt(f.in.value)}\nOdlazak: ${fmt(f.out.value)} (noćenja: ${nights})\nBroj gostiju: ${f.guests.value}` + (f.name.value ? `\nIme: ${f.name.value}` : '') + (f.note.value ? `\nNapomena: ${f.note.value}` : '');
    window.open('https://wa.me/381638353782?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });

  // lightbox
  const lb = $('#lb'), img = $('#lbImg');
  const shots = $$('.ph'); let i = 0;
  const show = k => { i = (k + shots.length) % shots.length; img.src = shots[i].dataset.full; img.alt = $('img', shots[i]).alt; };
  shots.forEach((b, k) => b.addEventListener('click', () => { show(k); lb.showModal(); }));
  $('.lb-x').addEventListener('click', () => lb.close());
  $('.lb-p').addEventListener('click', () => show(i - 1));
  $('.lb-n').addEventListener('click', () => show(i + 1));
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  document.addEventListener('keydown', e => {
    if (!lb.open) return;
    if (e.key === 'ArrowRight') show(i + 1);
    if (e.key === 'ArrowLeft') show(i - 1);
  });

  $('#yr').textContent = new Date().getFullYear();
})();
