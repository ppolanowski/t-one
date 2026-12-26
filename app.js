'use strict';
{
const TEL = '+48606313603';
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const DEMO = !!document.querySelector('meta[name=podglad]');

/* ---------- Lupa na pierwszym plakacie ---------- */
const plakat = $('plakat'), szklo = $('szklo'), wnetrze = szklo.querySelector('.wnetrze');
const auto = plakat.querySelector('.auto');
const wezLupe = async () => {
  const images = [...szklo.querySelectorAll('img')];
  for (const i of images) {
    if (i.dataset.srcset) i.srcset = i.dataset.srcset;
    else i.src = i.dataset.src;
  }
  await Promise.allSettled([...images.map(i => i.decode()), ...auto.getAnimations().map(a => a.finished)]);
  if (images.some(i => !i.naturalWidth)) return;
  let elapsed = calm ? Infinity : 0;
  const draw = () => {
    const mobile = innerWidth < 600, r = szklo.offsetWidth / 2;
    const x0 = auto.offsetLeft, y0 = auto.offsetTop, w = auto.offsetWidth, h = auto.offsetHeight;
    // Wjazd lupy, przednie nadkole, próg, powrót do ogniska rdzy.
    const route = [ [0,plakat.offsetWidth + 1.4*r,y0-r],
      [760,x0+w*.78,y0+h*.45], [1040,x0+w*.78,y0+h*.45],
      [2540,x0+w*(mobile ? .46 : .31),y0+h*.64],
      [3730,x0+w*(mobile ? .78 : .60),y0+h*(mobile ? .43 : .58)] ];
    const j = route.findIndex(p => p[0] > elapsed);
    let [,x,y] = route.at(-1);
    if (j > 0) {
      const [t,a,b] = route[j-1], [end,c,d] = route[j];
      const u = (elapsed-t)/(end-t), f = u*u*(3-2*u);
      x = a+(c-a)*f; y = b+(d-b)*f - h*.06*Math.sin(Math.PI*f);
    }
    szklo.style.transform = `translate(${x-r}px,${y-r}px)`;
    wnetrze.style.transform = `translate(${r-1.25*x}px,${r-1.25*y}px) scale(1.25)`;
    return j > 0;
  };
  const resize = () => {
    wnetrze.style.width = plakat.offsetWidth+'px';
    wnetrze.style.height = plakat.offsetHeight+'px';
    draw();
  };
  resize(); addEventListener('resize',resize);
  szklo.classList.add('jest');
  const start = performance.now();
  if (!calm) requestAnimationFrame(function frame(now) {
    elapsed = Math.max(0,now-start);
    if (draw()) requestAnimationFrame(frame);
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
  wezLupe();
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

// Trasy kulki długopisu, oddzielne pociągnięcia po podniesieniu ręki.
const digits = [
 ['M17 3 C9 -3 -1 23 3 30 C9 41 25 6 17 2 Q14 0 11 5'],
 ['M3 13 Q13 6 17 1 Q13 15 9 33'],
 ['M2 10 C11 -4 26 0 14 14 Q9 21 1 30 Q11 27 21 31'],
 ['M2 7 C19 -3 26 1 8 15 C31 11 11 41 0 29'],
 ['M15 0 L1 21 L22 18','M17 10 L12 33'],
 ['M20 2 L7 4 L3 16 C26 3 19 36 0 30'],
 ['M20 1 C8 5 -4 33 6 32 C19 32 23 9 5 19'],
 ['M2 5 L21 2 Q11 17 7 33','M5 18 L18 17'],
 ['M15 15 C32 -9 0 1 8 12 C32 35 -7 39 4 23 Q7 19 16 14'],
 ['M19 6 C17 -7 0 9 4 16 Q10 23 19 5 Q15 27 3 34']
];
const writeTime = (label, value) => {
  const canvas = el('canvas', {width: 480, height: 180});
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.dataset.time = value;
  label.replaceChildren(canvas);
  ctx.scale(3,3);
  const points = [];
  let tick = 0;
  [...value].forEach((ch,i) => {
    const strokes = ch === ':' ? ['M6 11 l-1 1.6','M3 24 l-1 1.7'] : digits[ch];
    for (const stroke of strokes) {
      const path = document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',stroke);
      const n = Math.ceil(path.getTotalLength()*2);
      for (let j=0;j<=n;j++) {
        const p = path.getPointAtLength(j/2), f = j/n;
        const x = [14,45,75,89,119][i]+p.x+(i%2 ? .045 : -.02)*p.y;
        const y = 12+[1,-1,0,1,0][i]+p.y*(i%2 ? 1.05 : 1);
        tick += 1.18 + .6*Math.cos(6.28*f);
        points.push({x,y,tick,r: .76+.38*Math.sin(Math.PI*f)+.09*Math.sin(j*.21+i)+(ch===':'?.5:0)});
      }
      tick += 52;
    }
  });
  const pen = el('i',{className:'ballpoint'});
  if (!calm) label.append(pen);
  let k=0;
  const liftPen = direction => pen.animate([
    {transform:'translate(-50%,-100%) rotate(20deg)'},
    {transform:'translate(-50%,-100%) translate(3px,-9px) rotate(25deg)',opacity:1,offset:.36},
    {transform:'translate(-50%,-100%) translate(43px,-36px) rotate(42deg)',opacity:0}
  ],{duration:450,easing:'ease-in',direction,fill:'both'});
  let start;
  function frame(now) {
    start ??= now;
    if (!canvas.isConnected || canvas.closest('.torn')) { pen.remove(); return; }
    const t = calm ? tick : Math.max(0,now-start)*tick/1080;
    while (k<points.length && points[k].tick<=t) {
      const {x,y,r} = points[k++];
      ctx.fillStyle = `rgba(0,0,0,${.35+.19*Math.sin(k*.67)**2})`;
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill();
    }
    if (k===points.length) {
      if (!pen.isConnected || !pen.animate) { pen.remove(); return; }
      const tip=points[k-1];
      pen.style.left=`${tip.x/1.6}%`;
      pen.style.top=`${tip.y/.6}%`;
      const exit=liftPen('normal');
      exit.onfinish=exit.oncancel=()=>pen.remove();
      return;
    }
    const a=points[Math.max(0,k-1)], b=points[k];
    const f=k ? (t-a.tick)/(b.tick-a.tick) : 0;
    const lift=b.tick-a.tick>10 ? 6*Math.sin(f*Math.PI) : 0;
    pen.style.left=`${(a.x+(b.x-a.x)*f)/1.6}%`;
    pen.style.top=`${(a.y+(b.y-a.y)*f-lift)/.6}%`;
    requestAnimationFrame(frame);
  }
  if (!calm && pen.animate) {
    pen.style.left=`${points[0].x/1.6}%`;
    pen.style.top=`${points[0].y/.6}%`;
    const entry=liftPen('reverse');
    entry.onfinish=()=>{ entry.cancel(); frame(performance.now()); };
  } else frame(performance.now());
};
const leaf = () => {
  const d = date ? day(date) : nowPL(), box = $('leafs');
  const old = box.firstElementChild;
  if (old?.dataset.d === iso(d)) {
    const label=old.querySelector('em');
    if (time && label.querySelector('canvas')?.dataset.time !== time) writeTime(label,time);
    if (!time) label.textContent='wybierz godzinę';
    return;
  }
  box.querySelector('.torn')?.remove();
  const label=el('em',{textContent:time || 'wybierz godzinę'});
  const l = el('div', { className: 'leaf' + (d.getDay() === 0 || holiday(d) ? ' sun' : '') },
    el('span', { textContent: DNI[d.getDay()] }), el('b', { textContent: d.getDate() }), el('span', { textContent: `${MIESD[d.getMonth()]} ${d.getFullYear()}` }), label);
  l.dataset.d = iso(d);
  box.prepend(l);
  if (time) writeTime(label,time);
  if (!old) return;
  if (calm || !old.animate) { old.remove(); return; }
  // Only the departing sheet tears, starting at its right corner.
  const edge=Array.from({length:121},(_,i)=>[100*i/120,17+Math.random()*4]);
  old.querySelector('.ballpoint')?.remove();
  const sheet=el('div',{className:'torn'}), ink=old.querySelector('canvas');
  const width=old.offsetWidth, count=15, step=width/count;
  const strips=[];
  for(let i=0;i<count;i++) {
    const strip=i ? old.cloneNode(true) : old;
    if (i && ink) strip.querySelector('canvas').getContext('2d').drawImage(ink,0,0);
    const top=edge.slice(i*8,i*8+9).map(([x,y])=>`${x}% ${y}px`);
    strip.style.clipPath=`polygon(${top.join(',')},${(i+1)*step+1.6}px ${edge[i*8+8][1]}px,${(i+1)*step+1.6}px 100%,${i*step}px 100%)`;
    strip.style.transformOrigin=`${i*step}px 20px`;
    const cut=strip.style.clipPath;
    strip.style.clipPath=`inset(12px ${width-(i+1)*step-1}px 0 ${i*step}px)`;
    sheet.append(strip); strips.push({strip,cut,loose:false});
  }
  box.append(sheet);
  const start=performance.now();
  function curl(now) {
    if (!sheet.isConnected) return;
    const t=Math.max(0,Math.min(1,(now-start)/800));
    if (t===1) { sheet.remove(); return; }
    const front=t/.59, fall=Math.max(0,(t-.59)/.41);
    let x=0,y=0;
    for (let i=0;i<count;i++) {
      const part=strips[i], bend=Math.max(0,Math.min(1,(front+i/count-1)*1.6));
      if (!bend) { x=(i+1)*step; continue; }
      if (!part.loose) {
        part.strip.style.clipPath=part.cut;
        part.strip.classList.add('loose');
        part.loose=true;
      }
      const dx=1-.76*bend*bend, dy=.28*Math.sin(bend*Math.PI)+.09*bend;
      part.strip.style.transform=`matrix(${dx},${dy},0,1,${x-i*step},${y})`;
      x+=step*dx; y+=step*dy;
    }
    sheet.style.transform=fall ? `translate(${-12*fall}%,${145*fall*fall}%) rotate(${14*fall}deg)` : 'none';
    requestAnimationFrame(curl);
  }
  curl(start);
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
