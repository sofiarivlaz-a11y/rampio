// Rampio · web de producto. Sin dependencias.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Correo de contacto: un único sitio para cambiarlo.
const CONTACTO = 'hola@rampio.me';

// ── Cabecera: sombra al hacer scroll y menú móvil ──
const header = $('.site-header');
const onScroll = () => header && header.classList.toggle('scrolled', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const menuBtn = $('.menu-btn');
const setMenu = (open) => { document.body.classList.toggle('menu-open', open); menuBtn?.setAttribute('aria-expanded', open); menuBtn?.setAttribute('aria-label', open ? 'Cerrar menú' : 'Menú'); };
menuBtn?.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
$$('.nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { setMenu(false); menuBtn?.focus(); } });
// Tocar el fondo del panel (fuera de los enlaces) también lo cierra
$('.nav')?.addEventListener('click', (e) => { if (e.target === e.currentTarget) setMenu(false); });
// Si se ensancha la ventana con el menú abierto, se cierra
matchMedia('(min-width: 921px)').addEventListener?.('change', (m) => { if (m.matches) setMenu(false); });
const isMobile = () => matchMedia('(max-width: 768px)').matches;

// ── Aparición al entrar en pantalla ──
if ('IntersectionObserver' in window && !reduce) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal, .reveal-m').forEach((el) => io.observe(el));
} else $$('.reveal, .reveal-m').forEach((el) => el.classList.add('in'));

// ── Hero: avisos de "Estimado hoy" que se apilan y suben ──
// Mismo cálculo que la calculadora: la primera hora no cuenta y cada hora o
// fracción computable se paga a 2 × IPREM (20 €/día) = 40 €.
const stack = $('.notif-stack');
if (stack && !reduce) {
  const POR_FRACCION = 2 * 20, MAX = 3;
  const SITIOS = ['Getafe', 'Coslada', 'Illescas', 'Valdemoro', 'Zaragoza', 'Sagunto', 'Martorell', 'El Prat', 'Mercasevilla', 'Cabanillas', 'Mercabarna', 'Azuqueca', 'Pinto', 'Ribarroja'];
  const ESPERAS = [60, 60, 75, 90, 105, 120, 120, 135, 150, 180, 180, 200, 225, 240, 270, 300]; // minutos computables
  const eur = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const fmtH = (min) => { const h = Math.floor(min / 60), m = min % 60; return h ? `${h} h${m ? ' ' + String(m).padStart(2, '0') + ' min' : ''}` : `${m} min`; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  let ultimo = 'Getafe';
  const place = (el, i) => {
    el.style.zIndex = 10 - i;
    el.style.opacity = i < 2 ? 1 : i === 2 ? .7 : 0;
    el.style.transform = `translateY(calc(var(--step) * ${-i})) scale(${1 - i * .05})`;
    el.style.boxShadow = i === 0 ? '' : '0 10px 24px -14px rgba(11,18,32,.3)';
  };
  const cards = () => $$('.notif', stack).filter((c) => !c.dataset.out);
  cards().forEach(place);
  function push() {
    let sitio; do sitio = pick(SITIOS); while (sitio === ultimo); ultimo = sitio;
    const comp = pick(ESPERAS), fr = Math.ceil(comp / 60);
    const el = document.createElement('div');
    el.className = 'float-card notif is-new';
    el.innerHTML = `<div class="lab">Estimado hoy</div><div class="num" style="color:var(--ok)">+${eur(fr * POR_FRACCION)}</div><div class="muted">${fmtH(comp)} computables · ${sitio}</div>`;
    el.style.opacity = 0; el.style.transform = 'translateY(34px) scale(.94)'; el.style.zIndex = 11;
    stack.appendChild(el);
    const lista = [el, ...cards().filter((c) => c !== el).reverse()];
    requestAnimationFrame(() => requestAnimationFrame(() => {
      lista.forEach((c, i) => {
        place(c, i);
        if (i >= MAX) { c.dataset.out = 1; setTimeout(() => c.remove(), 800); }
        if (i > 0) c.classList.remove('is-new');
      });
    }));
  }
  let timer = null, visible = true;
  const start = () => { if (!timer && visible && !document.hidden) timer = setInterval(push, 2600); };
  const stop = () => { clearInterval(timer); timer = null; };
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(stack);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  setTimeout(push, 1200);
}

// ── Cambio de imagen con fundido ──
function swapImg(img, src, alt) {
  if (!img || img.getAttribute('src') === src) return;
  const pre = new Image(); pre.src = src;
  img.classList.add('swap');
  const done = () => { img.src = src; if (alt) img.alt = alt; requestAnimationFrame(() => img.classList.remove('swap')); };
  pre.decode ? pre.decode().then(done, done) : setTimeout(done, 200);
}

// ── Galería interactiva Ordenador / Móvil (inicio) ──
$$('[data-gallery]').forEach((g) => {
  const sets = $$('[data-set]', g);
  const segBtns = $$('.seg button', g.parentElement);
  let timer = null, current = null;
  const caption = $('.g-caption', g);
  function show(set, i) {
    const tabs = $$('.g-tab', set);
    tabs.forEach((t, j) => t.setAttribute('aria-selected', j === i));
    const t = tabs[i];
    swapImg($('.g-stage img', set), t.dataset.src, t.dataset.alt);
    if (caption) caption.textContent = t.dataset.cap || '';
    set.dataset.i = i;
    // Móvil: puntos de posición y la pestaña activa siempre a la vista
    $$('.g-dots i', set).forEach((d, j) => d.classList.toggle('on', j === i));
    if (isMobile()) { const bar = $('.g-tabs', set); bar.scrollTo({ left: t.offsetLeft - bar.offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' }); }
    restart(set);
  }
  function restart(set) {
    clearTimeout(timer);
    if (reduce || g.classList.contains('paused')) return;
    timer = setTimeout(() => { const n = $$('.g-tab', set).length; show(set, (Number(set.dataset.i || 0) + 1) % n); }, 6000);
  }
  function pick(name) {
    sets.forEach((s) => { s.hidden = s.dataset.set !== name; });
    segBtns.forEach((b) => b.setAttribute('aria-selected', b.dataset.view === name));
    current = sets.find((s) => s.dataset.set === name);
    show(current, 0);
  }
  segBtns.forEach((b) => b.addEventListener('click', () => pick(b.dataset.view)));
  // Móvil: puntos indicadores y deslizar el dedo sobre la captura para cambiar
  sets.forEach((s) => {
    const n = $$('.g-tab', s).length;
    const dots = document.createElement('div');
    dots.className = 'g-dots'; dots.setAttribute('aria-hidden', 'true');
    dots.innerHTML = '<i></i>'.repeat(n);
    $('.g-stage', s).after(dots);
    const stage = $('.g-stage', s);
    let x0 = null, y0 = 0;
    stage.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      g.classList.add('paused');
      stage.dataset.swiped = '1'; setTimeout(() => delete stage.dataset.swiped, 400);
      const i = Number(s.dataset.i || 0);
      show(s, (i + (dx < 0 ? 1 : -1) + n) % n);
    }, { passive: true });
  });
  sets.forEach((s) => $$('.g-tab', s).forEach((t, i) => t.addEventListener('click', () => { g.classList.add('paused'); show(s, i); })));
  g.addEventListener('mouseenter', () => { g.classList.add('paused'); clearTimeout(timer); });
  g.addEventListener('mouseleave', () => { g.classList.remove('paused'); if (current) restart(current); });
  // Solo arranca el carrusel cuando se ve
  const first = segBtns.find((b) => b.getAttribute('aria-selected') === 'true')?.dataset.view || sets[0].dataset.set;
  pick(first);
});

// ── Pestañas horizontales con imagen (panel de empresa) ──
$$('[data-tabs]').forEach((box) => {
  const btns = $$('.tabs-h button', box);
  const img = $('[data-tabs-img]', box);
  const descs = $$('[data-desc]', box);
  btns.forEach((b, i) => b.addEventListener('click', () => {
    btns.forEach((x) => x.setAttribute('aria-selected', x === b));
    swapImg(img, b.dataset.src, b.dataset.alt);
    descs.forEach((d) => { d.hidden = d.dataset.desc !== b.dataset.key; });
    if (isMobile()) { const bar = b.parentElement; bar.scrollTo({ left: b.offsetLeft - 20, behavior: reduce ? 'auto' : 'smooth' }); }
    const url = $('.browser-bar .url span', box); if (url && b.dataset.url) url.textContent = b.dataset.url;
  }));
  // Flechas del teclado
  $('.tabs-h', box)?.addEventListener('keydown', (e) => {
    const i = btns.indexOf(document.activeElement); if (i < 0) return;
    const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
    if (n == null) return; const t = btns[(n + btns.length) % btns.length]; t.focus(); t.click();
  });
});

// ── Visor ampliado de capturas ──
const lb = document.createElement('div');
lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Captura ampliada');
lb.innerHTML = '<img alt=""><span class="lb-hint">Desliza para ver toda la captura · pellizca para ampliar</span><button type="button" aria-label="Cerrar">×</button>';
document.body.appendChild(lb);
const closeLb = () => { lb.classList.remove('open', 'wide'); document.body.style.overflow = ''; };
lb.addEventListener('click', (e) => {
  // En móvil, con una captura ancha, tocar la imagen no cierra: hay que poder moverla.
  if (lb.classList.contains('wide') && e.target.tagName === 'IMG') return;
  closeLb();
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });
document.addEventListener('click', (e) => {
  const img = e.target.closest('.zoomable img, img.zoomable');
  if (!img || img.closest('[data-swiped]')) return;
  const i = $('img', lb); i.src = img.currentSrc || img.src; i.alt = img.alt;
  const wide = isMobile() && img.naturalWidth > img.naturalHeight;
  lb.classList.toggle('wide', wide);
  if (wide) { document.body.style.overflow = 'hidden'; lb.scrollTo(0, 0); }
  lb.classList.add('open'); $('button', lb).focus();
});

// ── Índice de pasos fijo (cómo funciona) ──
const stepLinks = $$('.steps-nav a');
if (stepLinks.length && 'IntersectionObserver' in window) {
  const map = new Map(stepLinks.map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    stepLinks.forEach((a) => a.classList.remove('on'));
    const a = map.get(e.target.id); if (a) { a.classList.add('on'); a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' }); }
  }), { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
}

// ── Calculadora art. 22 Ley 15/2009 ──
// Misma regla que la app (server/lib/calc.js, versión 2.0):
// inicio = máx(llegada, cita); fin = fin de la carga o descarga; la primera hora no cuenta;
// cada hora o fracción = 2 × IPREM diario; tope de 10 h por día natural;
// recargo del 25 % el segundo día y del 50 % del tercero en adelante.
const calc = $('#calc');
if (calc) {
  const f = (id) => $('#' + id, calc);
  const toMin = (v) => { const [h, m] = (v || '0:0').split(':').map(Number); return h * 60 + m; };
  const fmtH = (min) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? `${h} h${m ? ' ' + String(m).padStart(2, '0') + ' min' : ''}` : `${m} min`; };
  const eur = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
  const clock = (min) => { const d = ((min % 1440) + 1440) % 1440; return `${String(Math.floor(d / 60)).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`; };
  function run() {
    const cita = toMin(f('c-cita').value), lleg = toMin(f('c-llegada').value);
    let fin = toMin(f('c-fin').value);
    const desdeLlegada = f('c-desde').checked;
    const iprem = Math.max(0, Number(f('c-iprem').value) || 0);
    const porHora = 2 * iprem;
    // Si llegas antes de la cita, cuenta desde la cita (salvo que marques lo contrario).
    const ini = desdeLlegada ? lleg : Math.max(lleg, cita);
    while (fin <= ini) fin += 1440; // la espera cruza la medianoche
    const par = fin - ini;
    // Trocear por día natural
    let rest = par - 60; const dias = []; let t = ini, primera = 60;
    while (t < fin) {
      const finDia = (Math.floor(t / 1440) + 1) * 1440;
      const hasta = Math.min(fin, finDia);
      let mins = hasta - t;
      if (primera > 0) { const q = Math.min(primera, mins); mins -= q; primera -= q; }
      dias.push(Math.min(mins, 600));
      t = hasta;
    }
    const filas = [];
    let total = 0, fracciones = 0;
    if (par > 60) {
      dias.forEach((m, i) => {
        if (m <= 0) return;
        const fr = Math.ceil(m / 60), rec = i === 0 ? 1 : i === 1 ? 1.25 : 1.5;
        const imp = fr * porHora * rec; total += imp; fracciones += fr;
        filas.push([`Día ${i + 1}: ${fmtH(m)} → ${fr} ${fr === 1 ? 'fracción' : 'fracciones'}${rec > 1 ? ` · +${Math.round((rec - 1) * 100)} %` : ''}`, eur(imp)]);
      });
    }
    total = Math.round(total * 100) / 100;
    const out = $('#c-total', calc);
    out.textContent = eur(total);
    out.classList.toggle('zero', total === 0);
    $('#c-sub', calc).textContent = par <= 60
      ? `Esperaste ${fmtH(par)}: por debajo de 1 h no hay paralización reclamable.`
      : `Paralización de ${fmtH(par)} (${clock(ini)}–${clock(fin)}). La primera hora no cuenta.`;
    // Barra: espera previa (no cuenta), primera hora, computable
    const antes = Math.max(0, ini - lleg), span = (fin - Math.min(lleg, ini)) || 1;
    const prim = Math.min(60, par), comp = Math.max(0, par - 60);
    $('#c-bar', calc).innerHTML = `<i style="width:${antes / span * 100}%;background:rgba(255,255,255,.22)"></i><i style="width:${prim / span * 100}%;background:#A3ABB8"></i><i style="width:${comp / span * 100}%;background:#5B8CF0"></i>`;
    const rows = [['Espera desde ' + (desdeLlegada ? 'la llegada' : 'la cita'), fmtH(par)], ['Primera hora', par > 60 ? '− 1 h 00 min' : '—']];
    if (par > 60) rows.push(['Computable', `${fmtH(par - 60)} · ${fracciones} ${fracciones === 1 ? 'fracción' : 'fracciones'}`], [`Por fracción (2 × IPREM ${eur(iprem).replace(',00', '')})`, eur(porHora)]);
    $('#c-table', calc).innerHTML = [...rows, ...(filas.length > 1 ? filas : [])].map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('') + `<tr class="total"><td>Total estimado</td><td>${eur(total)}</td></tr>`;
    $('#c-antes', calc).hidden = antes <= 0;
    $('#c-antes-t', calc).textContent = fmtH(antes);
    if (sticky) { $('b', sticky).textContent = eur(total); $('span', sticky).textContent = par > 60 ? `${fracciones} ${fracciones === 1 ? 'fracción' : 'fracciones'} · ${fmtH(par)} de espera` : 'Sin paralización reclamable'; }
  }
  // Móvil: barra fija con el total mientras el resultado no se ve
  const sticky = document.createElement('button');
  sticky.type = 'button'; sticky.className = 'calc-sticky';
  sticky.innerHTML = '<div><b></b><span></span></div><em>Ver desglose</em>';
  sticky.addEventListener('click', () => $('.calc-out', calc).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }));
  document.body.appendChild(sticky);
  if ('IntersectionObserver' in window) {
    let outVis = false, inVis = false;
    const upd = () => sticky.classList.toggle('show', inVis && !outVis);
    new IntersectionObserver(([e]) => { outVis = e.isIntersecting; upd(); }, { rootMargin: '0px 0px -30% 0px' }).observe($('.calc-out', calc));
    new IntersectionObserver(([e]) => { inVis = e.isIntersecting; upd(); }).observe($('.calc-in', calc));
  }
  $$('input', calc).forEach((i) => i.addEventListener('input', run));
  $$('[data-preset]', calc).forEach((b) => b.addEventListener('click', () => {
    const [c, l, fi] = b.dataset.preset.split(',');
    f('c-cita').value = c; f('c-llegada').value = l; f('c-fin').value = fi; f('c-desde').checked = false; run();
  }));
  run();
}

// ── FAQ: filtro por categoría ──
const cats = $$('.faq-cats button');
cats.forEach((b) => b.addEventListener('click', () => {
  cats.forEach((x) => x.setAttribute('aria-pressed', x === b));
  $$('.faq details').forEach((d) => { d.hidden = b.dataset.cat !== 'all' && d.dataset.cat !== b.dataset.cat; });
}));

// ── Formulario de contacto: abre el correo con el mensaje ya escrito ──
const form = $('#contacto-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form);
    const asunto = `Rampio · ${d.get('perfil')} · ${d.get('nombre')}`;
    const cuerpo = `Nombre: ${d.get('nombre')}\nPerfil: ${d.get('perfil')}\nTeléfono: ${d.get('telefono') || '—'}\nCamiones: ${d.get('camiones') || '—'}\n\n${d.get('mensaje') || ''}`;
    location.href = `mailto:${CONTACTO}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
    $('.form-ok', form.parentElement).classList.add('show');
  });
}
$$('[data-mail]').forEach((a) => { a.href = 'mailto:' + CONTACTO; if (!a.textContent.trim()) a.textContent = CONTACTO; });

// Año del pie
$$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
