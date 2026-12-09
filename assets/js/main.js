// Cielo sale el 11 de diciembre de 2026 (hora de México): cambia "pre-save" por "escuchar"
if (Date.now() >= Date.parse('2026-12-11T00:00:00-06:00')) document.body.classList.add('lanzado');

{
  // Idioma ES / EN
  const body = document.body;
  const btns = document.querySelectorAll('.lang button');
  const setLang = (l) => {
    body.dataset.showLang = l;
    document.documentElement.lang = l;
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.l === l)));
    try { localStorage.setItem('lp-lang', l); } catch (e) {}
  };
  let start = 'es';
  if (location.hash === '#en') start = 'en';
  else { try { start = localStorage.getItem('lp-lang') || 'es'; } catch (e) {} }
  setLang(start);
  btns.forEach((b) => b.addEventListener('click', () => setLang(b.dataset.l)));

  // Cabecera sólida al hacer scroll
  const top = document.getElementById('top');
  const onScroll = () => top.classList.toggle('solid', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menú móvil
  const drawer = document.getElementById('drawer');
  const openBtn = document.getElementById('open-menu');
  const closeBtn = document.getElementById('close-menu');
  openBtn.addEventListener('click', () => { drawer.classList.add('open'); closeBtn.focus(); });
  const close = () => { drawer.classList.remove('open'); openBtn.focus(); };
  closeBtn.addEventListener('click', close);
  drawer.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => drawer.classList.remove('open')));
  drawer.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  // Aparición suave
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.15 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('in'));
  }
}

// Carruseles: flechas, teclado y barra de progreso
{
  document.querySelectorAll('.carousel').forEach((car) => {
    const track = car.querySelector('.track');
    const prev = car.querySelector('.prev');
    const next = car.querySelector('.next');
    const bar = car.querySelector('.bar i');
    const step = () => {
      const first = track.firstElementChild;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return first ? first.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    };
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const ratio = max > 0 ? track.scrollLeft / max : 0;
      const size = track.scrollWidth > 0 ? Math.min(1, track.clientWidth / track.scrollWidth) : 1;
      bar.style.width = (size * 100) + '%';
      bar.style.transform = 'translateX(' + (ratio * (1 / size - 1) * 100) + '%)';
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= max - 2;
      car.querySelector('.ctrl').style.visibility = max > 2 ? 'visible' : 'hidden';
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: step(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -step(), behavior: 'smooth' }); }
    });
    track.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(track);
    update();
  });
}

// Formulario de booking: arma el mensaje y lo abre en WhatsApp o en el correo
{
  const WA = '524423860838'; // número de WhatsApp con lada, solo dígitos (ej. 52442XXXXXXX). Vacío = se oculta el botón.
  const MAIL = 'leonard.plata@gmail.com';
  const form = document.getElementById('bk-form');
  if (form) {
    const waBtn = form.querySelector('.bk-wa');
    if (WA) waBtn.hidden = false;
    const err = form.querySelector('.bk-err');
    let via = 'mail';
    form.querySelectorAll('button[type=submit]').forEach((b) => b.addEventListener('click', () => { via = b.dataset.via; }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(form));
      if (!f.nombre.trim() || !f.lugar.trim() || !f.ciudad.trim()) { err.hidden = false; return; }
      err.hidden = true;
      const en = document.body.dataset.showLang === 'en';
      const lines = en
        ? ['Hi Leo! I want to book you.', '', 'Name: ' + f.nombre, 'Venue / event: ' + f.lugar, 'City: ' + f.ciudad, f.fecha ? 'Date: ' + f.fecha : '', f.aforo ? 'Capacity: ' + f.aforo : '', f.mensaje ? '\n' + f.mensaje : '']
        : ['¡Hola Leo! Quiero contratarte.', '', 'Nombre: ' + f.nombre, 'Lugar / evento: ' + f.lugar, 'Ciudad: ' + f.ciudad, f.fecha ? 'Fecha: ' + f.fecha : '', f.aforo ? 'Aforo: ' + f.aforo : '', f.mensaje ? '\n' + f.mensaje : ''];
      const text = lines.filter((l, i) => l !== '' || i === 1).join('\n');
      if (via === 'wa' && WA) {
        window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      } else {
        const subject = (en ? 'Booking: ' : 'Booking: ') + f.lugar + ' · ' + f.ciudad;
        location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      }
    });
  }
}
