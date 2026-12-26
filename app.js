'use strict';
{
const TEL = '+48606313603';
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const DEMO = !!document.querySelector('meta[name=podglad]');

/* ---------- Lupa na pierwszym plakacie ---------- */
const plakat = $('plakat'), szklo = $('szklo'), wnetrze = szklo.querySelector('.wnetrze');
const lupa = { x: 0, y: 0, tx: 0, ty: 0, raf: 0 };
const postaw = () => {
  const r = szklo.offsetWidth / 2, { x, y } = lupa;
  szklo.style.transform = `translate(${x - r}px,${y - r}px)`;
  wnetrze.style.transformOrigin = `${x}px ${y}px`;
  wnetrze.style.transform = `translate(${r - x}px,${r - y}px) scale(1.25)`;
};
const ruch = () => {
  lupa.x += (lupa.tx - lupa.x) * .11; lupa.y += (lupa.ty - lupa.y) * .11;
  postaw();
  lupa.raf = Math.hypot(lupa.tx - lupa.x, lupa.ty - lupa.y) > .3 ? requestAnimationFrame(ruch) : 0;
};
// punkt podany jako część szerokości i wysokości auta
const cel = (fx, fy) => {
  const c = plakat.querySelector('.auto'), k = (v, a, b) => Math.min(b, Math.max(a, v));
  lupa.tx = k(c.offsetLeft + c.offsetWidth * k(fx, .06, .94), 30, plakat.offsetWidth - 30);
  lupa.ty = c.offsetTop + c.offsetHeight * k(fy, .2, .82);
};
const wymiar = () => { wnetrze.style.width = plakat.offsetWidth + 'px'; wnetrze.style.height = plakat.offsetHeight + 'px'; };
const wezLupe = async () => {
  szklo.querySelectorAll('img').forEach(i => { if (i.dataset.srcset) i.srcset = i.dataset.srcset; else i.src = i.dataset.src; });
  await Promise.all([...szklo.querySelectorAll('img')].map(i => i.decode())).catch(() => {});
  const dom = innerWidth < 600 ? [.78, .43] : [.6, .58];
  wymiar(); cel(...dom);
  if (calm) { lupa.x = lupa.tx; lupa.y = lupa.ty; } else { lupa.x = plakat.offsetWidth + szklo.offsetWidth * .6; lupa.y = lupa.ty - 120; }
  postaw(); szklo.classList.add('jest');
  if (!calm) lupa.raf = requestAnimationFrame(ruch);
  addEventListener('resize', () => { wymiar(); cel(...dom); lupa.x = lupa.tx; lupa.y = lupa.ty; postaw(); });
  plakat.parentElement.addEventListener('pointermove', e => {
    const c = plakat.querySelector('.auto').getBoundingClientRect();
    if (e.clientY < c.top - 60) return;
    cel((e.clientX - c.left) / c.width, (e.clientY - c.top) / c.height);
    if (calm) { lupa.x = lupa.tx; lupa.y = lupa.ty; postaw(); } else lupa.raf ||= requestAnimationFrame(ruch);
  });
};

/* ---------- Usługi: część na dużym planie zmienia się z listą ---------- */
const list = $('list'), rows = [...list.children], scena = $('scena');
const partie = rows.map(li => { const i = li.querySelector('img'); return el('img', { alt: '', width: i.width, height: i.height, loading: 'lazy' }); });
let wybrana = -1;
const pokaz = n => { if (n !== wybrana) { wybrana = n; partie.forEach((p, i) => { p.className = i === n ? 'on' : i < n ? 'po' : ''; rows[i].classList.toggle('on', i === n); }); } };
// aktywna jest usługa, której nazwa leży najbliżej linii wzroku, więc nazwa zawsze jest na ekranie
const nazwy = rows.map(r => r.querySelector('h3')), gora = document.querySelector('.top');
const wybierz = () => {
  const ramka = list.getBoundingClientRect();
  if (ramka.top > innerHeight || ramka.bottom < 0) return;
  const pas = gora.offsetHeight, linia = pas + (innerHeight - pas) * .3;
  let n = 0, min = 1e9;
  nazwy.forEach((h, i) => { const r = h.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - linia); if (d < min) { min = d; n = i; } });
  pokaz(n);
};
addEventListener('load', () => {
  document.documentElement.classList.add('mat');
  setTimeout(wezLupe, 150);
  if (innerWidth > 900) {
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); partie.forEach((p, i) => { p.src = rows[i].querySelector('img').getAttribute('src'); p.loading = 'eager'; }); } }, { rootMargin: '900px' }).observe(list);
  }
});
scena.append(...partie);
pokaz(0);

/* ---------- Plakaty i paski ożywają raz, gdy się pojawią ---------- */
const raz = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { raz.unobserve(e.target); e.target.classList.add('widac'); } }), { threshold: .35 });
document.querySelectorAll('.plakaty article, .paski li').forEach(x => raz.observe(x));

// nakrętka w logo dokręca się przy przewijaniu
const naglowek = document.querySelector('.top .logo');
let ticking = false;
const przewin = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; wybierz(); if (!calm) naglowek.style.setProperty('--turn', scrollY / 5 + 'deg'); }); } };
addEventListener('scroll', przewin, { passive: true });
addEventListener('resize', przewin);

$('menu').addEventListener('click', e => { if (e.target.closest('a')) $('menu').hidePopover(); });

/* ---------- Kalendarz ---------- */
const MIES = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'];
const MIESD = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const DNI = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const long = s => { const d = day(s); return `${DNI[d.getDay()]}, ${d.getDate()} ${MIESD[d.getMonth()]}`; };
// data i godzina w Polsce, niezależnie od strefy telefonu
let clock, read = 0;
const nowPL = () => {
  if (Date.now() - read > 5000) { read = Date.now(); clock = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Warsaw' })); }
  return new Date(clock);
};
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

const holidays = {};
const holiday = d => {
  const y = d.getFullYear();
  if (!holidays[y]) {
    const a = y % 19, b = y / 100 | 0, c = y % 100;
    const h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7;
    const n = h + l - 7 * ((a + 11 * h + 22 * l) / 451 | 0) + 114;
    const easter = new Date(y, (n / 31 | 0) - 1, n % 31 + 1);
    holidays[y] = new Set(['01-01', '01-06', '05-01', '05-03', '08-15', '11-01', '11-11', '12-24', '12-25', '12-26'].map(x => `${y}-${x}`)
      .concat([0, 1, 49, 60].map(n => iso(add(easter, n)))));
  }
  return holidays[y].has(iso(d));
};

let cfg = { godziny: { 1: ['09:00', '17:00'], 2: ['09:00', '17:00'], 3: ['09:00', '17:00'], 4: ['09:00', '17:00'], 5: ['09:00', '17:00'], 6: ['10:00', '14:00'] }, coIleMinut: 60, dniNaprzod: 60, wyprzedzenieGodzin: 3, urlop: [] };
let busy = {}, blocked = new Set(), online = false;
let date = '', time = '', view = null, booked = false;

const hours = d => holiday(d) || cfg.urlop.includes(iso(d)) || blocked.has(iso(d)) ? null : cfg.godziny[d.getDay()] || null;
const slotsFor = d => {
  const h = hours(d), out = [];
  if (!h) return out;
  const now = nowPL(), soon = now.getTime() + cfg.wyprzedzenieGodzin * 36e5;
  for (let m = mins(h[0]); m < mins(h[1]); m += cfg.coIleMinut) {
    const t = `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), m / 60 | 0, m % 60).getTime();
    out.push([t, at > soon && !(busy[iso(d)] || []).includes(t)]);
  }
  return out;
};
const free = d => d <= add(nowPL(), cfg.dniNaprzod) && slotsFor(d).some(s => s[1]);

const leaf = () => {
  const d = date ? day(date) : nowPL();
  const l = el('div', { className: 'leaf' + (d.getDay() === 0 || holiday(d) ? ' sun' : '') },
    el('span', { textContent: DNI[d.getDay()] }), el('b', { textContent: d.getDate() }), el('span', { textContent: `${MIESD[d.getMonth()]} ${d.getFullYear()}` }),
    el('em', { textContent: time ? `godz. ${time}` : 'wybierz godzinę' }));
  l.dataset.d = iso(d);
  const old = $('leafs').lastElementChild;
  $('leafs').prepend(l);
  if (!old) return;
  if (calm || old.dataset.d === l.dataset.d) { old.remove(); return; }
  [...$('leafs').children].slice(2).forEach(x => x.remove());
  old.animate([{ transform: 'none' }, { transform: 'rotate(7deg) translateY(4%)', offset: .3, opacity: 1 }, { transform: 'rotate(26deg) translate(20%,84%)', offset: .8, opacity: 1 }, { transform: 'rotate(34deg) translate(28%,120%)', opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.45,0,.8,.6)' }).finished.then(() => old.remove(), () => {});
};

const drawSlots = () => {
  const box = $('slots');
  box.replaceChildren(...slotsFor(day(date)).map(([t, ok]) => {
    const b = el('button', { type: 'button', textContent: t.replace(/^0/, ''), disabled: !ok || booked, onclick: () => { time = t; $('b-err').textContent = ''; drawSlots(); leaf(); $('slots').querySelector('[aria-pressed=true]').focus(); } });
    b.setAttribute('aria-pressed', t === time);
    if (!ok) b.setAttribute('aria-label', `${t}, niedostępna`);
    return b;
  }));
};
const drawMonth = () => {
  const y = view.getFullYear(), m = view.getMonth(), now = nowPL(), last = add(now, cfg.dniNaprzod);
  $('month').textContent = `${MIES[m]} ${y}`;
  $('prev').disabled = y === now.getFullYear() && m === now.getMonth();
  $('next').disabled = new Date(y, m + 1, 1) > last;
  const cells = ['pn', 'wt', 'śr', 'cz', 'pt', 'sb', 'nd'].map(x => el('span', { textContent: x, ariaHidden: 'true' }));
  const n = new Date(y, m + 1, 0).getDate(), lead = (view.getDay() + 6) % 7;
  for (let i = 1; i <= n; i++) {
    const d = new Date(y, m, i), s = iso(d);
    const b = el('button', { type: 'button', textContent: i, disabled: !free(d) || booked, onclick: () => choose(s) });
    b.setAttribute('aria-label', long(s) + (free(d) ? '' : ', brak terminów'));
    b.setAttribute('aria-pressed', s === date);
    if (i === 1) b.style.gridColumnStart = lead + 1;
    cells.push(b);
  }
  $('cal').replaceChildren(...cells);
};
const choose = (s, focus = true) => {
  if (s !== date) { date = s; time = ''; }
  drawMonth(); drawSlots(); leaf();
  if (focus) $('cal').querySelector('[aria-pressed=true]')?.focus();
};
const firstFree = () => { let d = nowPL(); for (let i = 0; i <= cfg.dniNaprzod; i++, d = add(d, 1)) if (free(d)) return iso(d); return iso(nowPL()); };
const startCal = () => { const f = date && free(day(date)) ? date : firstFree(); view = new Date(day(f).getFullYear(), day(f).getMonth(), 1); choose(f, false); };
const move = n => { view = new Date(view.getFullYear(), view.getMonth() + n, 1); drawMonth(); };
$('prev').onclick = () => move(-1);
$('next').onclick = () => move(1);

/* ---------- Łączność z api.php ---------- */
const demoStore = { get: () => { try { return JSON.parse(localStorage.tone || '{}'); } catch { return {}; } }, set: v => { try { localStorage.tone = JSON.stringify(v); } catch {} } };
const api = async (action, body) => {
  // GitHub Pages: formularze przygotowują wiadomość wyłącznie lokalnie.
  if (!DEMO) throw new Error('Tryb statyczny');
  if (DEMO) {
    const s = demoStore.get();
    if (action === 'terminy') return { zajete: s, zamkniete: [] };
    if (action === 'rezerwuj') { (s[body.data] ||= []).push(body.godzina); demoStore.set(s); }
    return { ok: true };
  }
  const r = await fetch('api.php?a=' + action, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  if (!(r.headers.get('content-type') || '').includes('json')) throw new Error('brak api');
  return r.json();
};
const loadBusy = async () => { const r = await api('terminy'); busy = r.zajete || {}; blocked = new Set(r.zamkniete); online = true; };

const services = ['Weryfikacja usterki', 'Diagnostyka komputerowa', 'Przygotowanie do przeglądu', 'Ocena auta przy kupnie lub sprzedaży', 'Auto klasyczne', ...rows.slice(1).map(r => r.querySelector('h3').textContent), 'Inna sprawa'];
$('b-usluga').append(el('option', { value: '', textContent: 'Wybierz' }), ...services.map(s => el('option', { textContent: s })));
document.addEventListener('click', e => {
  const a = e.target.closest('[data-usluga]');
  if (a) $('b-usluga').value = a.dataset.usluga;
  if (e.target.closest('[data-dialog]')) $('priv').showModal();
});
$('b-odbior').onchange = e => { $('adresbox').hidden = !e.target.checked; $('b-adres').required = e.target.checked; };

/* ---------- Formularze ---------- */
const phoneOk = v => /^(\+?48)?\d{9}$/.test(v.replace(/[\s()-]/g, '')) || /^\+\d{8,15}$/.test(v.replace(/[\s()-]/g, ''));
const check = (form, err) => {
  let bad = null, msg = '';
  for (const f of form.elements) {
    if (!f.name || f.type === 'radio') continue;
    let m = '';
    if (f.required && !f.value.trim()) m = 'Uzupełnij pole: ' + f.closest('label').firstChild.textContent.trim().toLowerCase() + '.';
    if (f.required && f.closest('label').querySelector('i') && !f.value.trim()) m = 'Uzupełnij markę i model auta.';
    else if (f.name === 'tel' && f.value.trim() && !phoneOk(f.value)) m = 'Sprawdź numer telefonu, powinien mieć 9 cyfr.';
    else if (f.name === 'vin' && f.value && !vinOk(f.value)) m = 'Numer VIN ma 17 znaków, bez liter I, O i Q. Możesz też zostawić to pole puste.';
    else if (f.name === 'rok' && f.value && !/^(19|20)\d\d$/.test(f.value)) m = 'Podaj rocznik w postaci czterech cyfr, np. 2014.';
    f.setAttribute('aria-invalid', !!m);
    if (m && !bad) { bad = f; msg = m; }
  }
  err.textContent = msg;
  bad?.focus();
  return !bad;
};
const data = form => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
const show = (box, title, text, ...rest) => { box.replaceChildren(el('h3', { textContent: title }), el('p', { textContent: text }), ...rest); box.hidden = false; box.focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
// Gdy serwer nie odpowiada, klient wysyła gotową wiadomość sam
const byHand = (box, text) => {
  const copy = el('button', { type: 'button', className: 'link', textContent: 'Skopiuj treść', onclick: () => navigator.clipboard?.writeText(text).then(() => { copy.textContent = 'Skopiowano'; }, () => {}) });
  show(box, 'Został jeden krok', 'Wyślij nam tę wiadomość. Bez niej nie dowiemy się o zgłoszeniu.', el('pre', { textContent: text }),
    el('div', {}, el('a', { className: 'btn', href: `sms:${TEL}?&body=${encodeURIComponent(text)}`, textContent: 'Wyślij SMS' }), el('a', { className: 'btn', href: `https://wa.me/${TEL.slice(1)}?text=${encodeURIComponent(text)}`, target: '_blank', rel: 'noopener', textContent: 'Wyślij na WhatsApp' }), copy));
};
const ics = v => {
  const z = s => s.replace(/[-:]/g, ''), end = mins(v.godzina) + 30, e = `${String(end / 60 | 0).padStart(2, '0')}${String(end % 60).padStart(2, '0')}00`;
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//T-one//PL', 'BEGIN:VEVENT', `UID:${Date.now()}@t-one`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;TZID=Europe/Warsaw:${z(v.data)}T${z(v.godzina)}00`, `DTEND;TZID=Europe/Warsaw:${z(v.data)}T${e}`, 'SUMMARY:T-one Mechanika: oddanie auta', 'LOCATION:ul. Łosia 1\\, 80-175 Gdańsk', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Wizyta w T-one', 'TRIGGER:-P1D', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'));
};

$('bookform').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, err = $('b-err');
  if (!time) { err.textContent = 'Wybierz godzinę w kalendarzu.'; $('slots').scrollIntoView({ block: 'center' }); $('slots').querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); return; }
  if (!check(f, err)) return;
  const v = { ...data(f), data: date, godzina: time };
  const done = $('b-done'), btn = $('b-send');
  btn.disabled = true;
  try {
    const r = await api('rezerwuj', v);
    if (!r.ok) {
      err.textContent = r.blad || 'Nie udało się zapisać terminu. Zadzwoń: 606 313 603.';
      if (r.zajety) { await loadBusy(); time = ''; startCal(); }
      return;
    }
    booked = true; drawMonth(); drawSlots();
    f.hidden = true;
    $('leafs').append(el('div', { className: 'stamp', textContent: 'Zapisane' }));
    show(done, 'Termin zapisany', `Czekamy na Ciebie: ${long(v.data)}, godz. ${v.godzina}, ul. Łosia 1. Jeśli plany się zmienią, zadzwoń pod 606 313 603.`,
      ...(DEMO ? [el('p', { className: 'small', textContent: 'To podgląd strony: rezerwacja zapisała się tylko w tej przeglądarce i nie trafiła do warsztatu.' })]
        : [el('div', {}, el('a', { className: 'btn', href: ics(v), download: 'wizyta-t-one.ics', textContent: 'Dodaj do kalendarza' }))]));
    f.reset();
  } catch {
    f.hidden = true;
    byHand(done, `Dzień dobry, chcę umówić wizytę: ${long(v.data)}, godz. ${v.godzina}. ${v.usluga}. Auto: ${v.auto}${v.rok ? ' ' + v.rok : ''}.${v.opis ? ' ' + v.opis : ''}${v.odbior ? ' Proszę o odbiór auta: ' + v.adres + '.' : ''} ${v.imie}, ${v.tel}`);
  } finally { btn.disabled = false; }
};

const vinOk = s => /^[A-HJ-NPR-Z0-9]{17}$/i.test(s);
$('q-vin').oninput = e => {
  const v = e.target.value = e.target.value.replace(/\s/g, '').toUpperCase();
  $('vinmsg').textContent = !v ? '17 znaków, bez liter I, O i Q' : /[IOQ]/.test(v) ? 'W numerze VIN nie ma liter I, O i Q. To pewnie 1 albo 0.' : v.length < 17 ? `Brakuje jeszcze: ${17 - v.length}` : vinOk(v) ? 'Długość się zgadza' : 'VIN składa się tylko z liter i cyfr';
};
$('q-kw').oninput = e => { const n = +e.target.value; $('km').textContent = n > 0 ? `to ${Math.round(n * 1.35962)} KM` : ''; };
$('quoteform').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, done = $('q-done'), btn = $('q-send');
  if (!check(f, $('q-err'))) return;
  const v = data(f);
  btn.disabled = true;
  try {
    const r = await api('wycena', v);
    if (!r.ok) { $('q-err').textContent = r.blad || 'Nie udało się wysłać. Zadzwoń: 606 313 603.'; return; }
    show(done, 'Pytanie wysłane', DEMO ? 'To podgląd strony: wiadomość nie trafiła do warsztatu.' : `Odezwiemy się pod numerem ${v.tel}.`);
    f.reset(); $('km').textContent = '';
  } catch {
    byHand(done, `Dzień dobry, proszę o wycenę: ${v.opis}. Auto: ${v.auto}${v.rok ? ' ' + v.rok : ''}${v.cm3 ? ', ' + v.cm3 + ' cm3' : ''}${v.kw ? ', ' + v.kw + ' kW' : ''}${v.paliwo ? ', ' + v.paliwo.toLowerCase() : ''}${v.vin ? ', VIN ' + v.vin : ''}. ${v.imie}, ${v.tel}`);
  } finally { btn.disabled = false; }
};

/* ---------- Start ---------- */
const status = () => {
  const n = nowPL(), h = hours(n), m = n.getHours() * 60 + n.getMinutes(), t = s => s.replace(/^0/, '').replace(':00', '');
  let s = '';
  if (h && m >= mins(h[0]) && m < mins(h[1])) s = `Otwarte do ${t(h[1])}`;
  else for (let i = h && m < mins(h[0]) ? 0 : 1; i < 15; i++) { const d = add(n, i), x = hours(d); if (x) { s = `Otwieramy ${i === 0 ? 'dziś' : i === 1 ? 'jutro' : ['w niedzielę', 'w poniedziałek', 'we wtorek', 'w środę', 'w czwartek', 'w piątek', 'w sobotę'][d.getDay()]} o ${t(x[0])}`; break; } }
  if (s) document.querySelectorAll('.otwarte').forEach(x => { x.textContent = s; });
};
// dopiero po pierwszym wyświetleniu strony, żeby go nie opóźniać
requestAnimationFrame(() => setTimeout(() => {
  // wejście prosto na #sekcję: najpierw prawdziwe wysokości, potem ustawienie przy nagłówku
  const cel = location.hash && $(location.hash.slice(1));
  document.querySelectorAll('section').forEach((s, i) => cel ? s.classList.add('ready') : setTimeout(() => s.classList.add('ready'), i * 20));
  startCal(); status();
  const initialHash = location.hash;
  const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(resolve => window.addEventListener('load', resolve, {once:true}));
  Promise.all([loaded, document.fonts.ready]).then(() => requestAnimationFrame(() => {
    if (cel && location.hash === initialHash && Math.abs(cel.getBoundingClientRect().top) < innerHeight) cel.scrollIntoView({behavior:'instant'});
    document.documentElement.classList.add('nav-ready');
  }));
  Promise.allSettled([fetch('godziny.json').then(r => r.json()).then(c => { cfg = { ...cfg, ...c }; }), loadBusy()]).then(() => { if (!booked) { const t = time; startCal(); if (t && slotsFor(day(date)).some(s => s[0] === t && s[1])) { time = t; drawSlots(); leaf(); } } status(); });
}));
}
