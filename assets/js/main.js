/* ===== Animaciones al hacer scroll: revela los elementos .reveal al entrar en pantalla ===== */
(function () {
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });
})();

/* ===== Lookbook: flechas, teclado, contador y estado de los botones ===== */
(function () {
  var track = document.getElementById('lookTrack');
  if (!track) return;
  var prev = document.getElementById('lookPrev'), next = document.getElementById('lookNext'), count = document.getElementById('lookCount');
  var items = track.children;
  var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stepWidth() { return items[0].offsetWidth + (parseFloat(getComputedStyle(track).columnGap) || 0); }
  function go(dir) { track.scrollBy({ left: dir * stepWidth(), behavior: smooth ? 'smooth' : 'auto' }); }
  function update() {
    var atStart = track.scrollLeft <= 2;
    var atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    var i = atEnd ? items.length - 1 : Math.round(track.scrollLeft / stepWidth());
    prev.setAttribute('aria-disabled', atStart ? 'true' : 'false'); next.setAttribute('aria-disabled', atEnd ? 'true' : 'false');
    count.textContent = pad(i + 1) + ' / ' + pad(items.length);
  }
  prev.addEventListener('click', function () { go(-1); });
  next.addEventListener('click', function () { go(1); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* ===== Tarjeta de producto: se abre al pulsar una prenda del "Nuevo drop" (usa <dialog>: Esc, foco y fondo inerte nativos) ===== */
(function () {
  var dlg = document.getElementById('productDialog');
  if (!dlg || typeof dlg.showModal !== 'function') return; /* sin soporte: los enlaces siguen llevando a #contacto */
  var photo = document.getElementById('pdPhoto'), title = document.getElementById('pdTitle'), price = document.getElementById('pdPrice');
  function open(card) {
    var pic = card.querySelector('.photo');
    var img = Array.prototype.filter.call(pic.classList, function (c) { return /^img-/.test(c); })[0] || '';
    photo.className = 'photo pd-photo ' + img;
    photo.setAttribute('aria-label', (pic.getAttribute('aria-label') || '').replace(/^Nuevo:\s*/, ''));
    title.textContent = card.querySelector('.name').textContent;
    price.textContent = card.querySelector('.price').textContent;
    Array.prototype.forEach.call(dlg.querySelectorAll('input[name="talla"]'), function (r) { r.checked = false; });
    dlg.showModal();
  }
  Array.prototype.forEach.call(document.querySelectorAll('.products .product'), function (card) {
    card.addEventListener('click', function (e) { e.preventDefault(); open(card); });
    card.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); open(card); } });
  });
  document.getElementById('pdClose').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); /* clic en el fondo oscuro */
  document.getElementById('pdBuy').addEventListener('click', function () { dlg.close(); });
})();

/* ===== Historia detrás del drop (móvil): indicadores de las tarjetas deslizables ===== */
(function () {
  var story = document.querySelector('#archivo .story');
  var dots = document.querySelectorAll('#archivo .story-dots button');
  if (!story || !dots.length) return;
  var cards = story.children;
  var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function step() { return cards[0].offsetWidth + (parseFloat(getComputedStyle(story).columnGap) || 0); }
  function sync() { /* solo es una región enfocable/desplazable cuando de verdad hay scroll horizontal */
    if (story.scrollWidth > story.clientWidth + 1) {
      story.setAttribute('role', 'region'); story.setAttribute('aria-label', 'Historia del drop: desliza para ver más'); story.setAttribute('tabindex', '0');
    } else { story.removeAttribute('role'); story.removeAttribute('aria-label'); story.removeAttribute('tabindex'); }
  }
  function mark() {
    var i = Math.min(cards.length - 1, Math.max(0, Math.round(story.scrollLeft / step())));
    Array.prototype.forEach.call(dots, function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
  }
  story.addEventListener('scroll', mark, { passive: true });
  window.addEventListener('resize', function () { sync(); mark(); });
  Array.prototype.forEach.call(dots, function (d, k) {
    d.addEventListener('click', function () { story.scrollTo({ left: k * step(), behavior: smooth ? 'smooth' : 'auto' }); });
  });
  sync(); mark();
})();

/* ===== Menú móvil: abre/cierra la navegación en pantallas estrechas (Esc o elegir un enlace lo cierra) ===== */
(function () {
  var header = document.querySelector('header.nav');
  var btn = document.getElementById('menuToggle');
  var links = document.getElementById('mainNav');
  if (!header || !btn || !links) return;
  function setOpen(open) {
    header.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function () { setOpen(!header.classList.contains('menu-open')); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) { setOpen(false); btn.focus(); }
  });
  window.matchMedia('(min-width: 601px)').addEventListener('change', function (e) { if (e.matches) setOpen(false); });
})();

/* ===== Formularios: validación en cliente y confirmación =====
   IMPORTANTE: hoy NO se envía nada a ningún servidor. Antes de publicar, conectar el punto marcado con TODO
   a un servicio de email/backend (y validar de nuevo en el servidor). */
function handleForm(id, okText) {
  var form = document.getElementById(id);
  if (!form) return;
  var msg = form.querySelector('.msg');
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function problem(f) {
    var v = f.value.trim();
    if (f.required && !v) return 'Completa los campos obligatorios.';
    if (f.type === 'email' && v && !EMAIL.test(v)) return 'Escribe un correo válido.';
    return '';
  }
  form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var first = null, text = '';
    Array.prototype.forEach.call(form.querySelectorAll('input, textarea'), function (f) {
      var p = problem(f);
      if (p) { f.setAttribute('aria-invalid', 'true'); if (!first) { first = f; text = p; } }
    });
    if (first) { msg.textContent = text; first.focus(); return; }
    /* TODO producción: enviar aquí los datos (fetch POST al servicio elegido) y mostrar okText solo si responde bien */
    msg.textContent = okText;
    form.reset();
  });
}
handleForm('contact', 'Mensaje recibido. Te escribimos pronto.');
