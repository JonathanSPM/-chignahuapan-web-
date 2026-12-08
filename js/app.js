/* ============================================================
   CHIGNAHUAPAN · PUEBLO MÁGICO
   Interacción del sitio
   ------------------------------------------------------------
   Sin dependencias. Todo el contenido editable está en index.html
   y los datos de atractivos/rutas en este archivo.
   ============================================================ */
(() => {
  'use strict';

  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smoothBehavior = reduceMotion ? 'auto' : 'smooth';

  const header = $('#site-header');
  const navToggle = $('#nav-toggle');
  const mobileMenu = $('#mobile-menu');

  /* ----------------------------------------------------------
     Utilidades generales
  ---------------------------------------------------------- */
  let toastTimer;

  function showToast(message) {
    const toast = $('#toast');
    const text = $('#toast-message');
    if (!toast || !text) return;
    text.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3000);
  }

  function syncBodyLock() {
    const modalOpen = $('#attraction-modal')?.classList.contains('is-open');
    const lightboxOpen = $('#lightbox')?.classList.contains('is-open');
    const menuOpen = document.body.classList.contains('menu-open');
    document.body.classList.toggle('is-locked', Boolean(modalOpen || lightboxOpen || menuOpen));
  }

  function trapFocus(event, container) {
    if (event.key !== 'Tab') return;
    const focusables = $$(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter((element) => element.offsetParent !== null || element === document.activeElement);

    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand('copy');
        area.remove();
        return copied;
      } catch (fallbackError) {
        return false;
      }
    }
  }

  /* ----------------------------------------------------------
     Año actual
  ---------------------------------------------------------- */
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ----------------------------------------------------------
     Menú móvil
  ---------------------------------------------------------- */
  function openMenu() {
    document.body.classList.add('menu-open');
    header?.classList.add('menu-open');
    navToggle?.setAttribute('aria-expanded', 'true');
    navToggle?.setAttribute('aria-label', 'Cerrar menú');
    syncBodyLock();
  }

  function closeMenu() {
    document.body.classList.remove('menu-open');
    header?.classList.remove('menu-open');
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label', 'Abrir menú');
    syncBodyLock();
  }

  navToggle?.addEventListener('click', () => {
    if (document.body.classList.contains('menu-open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  $$('a', mobileMenu).forEach((link) => {
    link.addEventListener('click', () => {
      if (document.body.classList.contains('menu-open')) closeMenu();
    });
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1080) closeMenu();
  });

  /* ----------------------------------------------------------
     Cabecera: scroll, progreso, enlace activo y volver arriba
  ---------------------------------------------------------- */
  const progress = $('#scroll-progress');
  const backToTop = $('#back-to-top');
  const navLinks = $$('.main-nav a');
  const navSections = navLinks
    .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
    .filter((item) => item.section);

  let scrollTicking = false;

  function updateOnScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (progress) progress.style.width = `${ratio * 100}%`;
    header?.classList.toggle('is-scrolled', scrollY > 38);
    backToTop?.classList.toggle('is-visible', scrollY > 620);

    const marker = scrollY + (header?.offsetHeight || 84) + window.innerHeight * 0.24;
    let current = null;
    navSections.forEach((item) => {
      if (item.section.offsetTop <= marker) current = item.link;
    });
    navLinks.forEach((link) => link.classList.toggle('is-current', link === current));

    scrollTicking = false;
  }

  function requestScrollUpdate() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateOnScroll);
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  updateOnScroll();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: smoothBehavior });
  });

  /* ----------------------------------------------------------
     Hero: carrusel de imágenes
  ---------------------------------------------------------- */
  const hero = $('#inicio');
  const heroSlides = $$('.hero-slide');
  const heroDots = $$('.hero-dot');
  const heroCaption = $('#hero-caption');
  const heroCaptions = [
    'Plaza de Armas · Kiosco mudéjar',
    'Salto de Quetzalapan · 200 m de caída',
    'Kiosco mudéjar · luz de noche',
  ];

  let heroIndex = 0;
  let heroTimer = null;

  function goToSlide(index) {
    if (!heroSlides.length) return;
    heroIndex = (index + heroSlides.length) % heroSlides.length;

    heroSlides.forEach((slide, i) => slide.classList.toggle('is-active', i === heroIndex));
    heroDots.forEach((dot, i) => {
      const active = i === heroIndex;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });

    if (heroCaption) {
      heroCaption.style.opacity = '0';
      window.setTimeout(() => {
        heroCaption.textContent = heroCaptions[heroIndex] || '';
        heroCaption.style.opacity = '1';
      }, 180);
    }
  }

  function stopHeroTimer() {
    window.clearInterval(heroTimer);
    heroTimer = null;
  }

  function startHeroTimer() {
    if (reduceMotion || heroSlides.length < 2) return;
    stopHeroTimer();
    heroTimer = window.setInterval(() => goToSlide(heroIndex + 1), 6800);
  }

  heroDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      goToSlide(Number(dot.dataset.slide));
      startHeroTimer();
    });
  });

  hero?.addEventListener('mouseenter', stopHeroTimer);
  hero?.addEventListener('mouseleave', startHeroTimer);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopHeroTimer();
    else startHeroTimer();
  });

  startHeroTimer();

  /* ----------------------------------------------------------
     Animaciones de aparición
  ---------------------------------------------------------- */
  const revealElements = $$('.reveal');

  function revealAll() {
    revealElements.forEach((element) => element.classList.add('is-visible'));
  }

  try {
    if ('IntersectionObserver' in window && !reduceMotion) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -7% 0px' }
      );
      revealElements.forEach((element) => revealObserver.observe(element));
    } else {
      revealAll();
    }
  } catch (error) {
    revealAll();
  }

  /* ----------------------------------------------------------
     Atractivos: filtros y modal
  ---------------------------------------------------------- */
  const attractions = {
    laguna: {
      tag: 'Naturaleza',
      tagClass: 'tag-nature',
      kicker: 'Nueve ojos de agua',
      title: 'Laguna de Chignahuapan',
      img: 'img/atractivo-laguna.jpg',
      alt: 'Aguas tranquilas de la Laguna de Chignahuapan con la orilla arbolada al fondo',
      desc: 'A cinco minutos del centro, la laguna es el corazón líquido de Chignahuapan. Su nombre nace de los nueve manantiales que la alimentan y que, según la tradición, representan los nueve niveles del Mictlán. Hoy es el lugar perfecto para pasear en lancha, probar la trucha de la región y ver cómo la neblina se posa sobre el agua al atardecer.',
      tip: 'Llega una hora antes del atardecer y busca el muelle orientado al poniente. En temporada de Día de Muertos, la laguna se convierte en el escenario del Festival de la Luz y la Vida.',
      meta: [
        { icon: 'i-pin', text: 'A 5 minutos del centro histórico' },
        { icon: 'i-clock', text: 'Mejor al atardecer' },
        { icon: 'i-water', text: 'Lancha, pesca de trucha y miradores' },
      ],
    },
    basilica: {
      tag: 'Cultura y fe',
      tagClass: 'tag-culture',
      kicker: '12 metros de devoción',
      title: 'Basílica de la Inmaculada',
      img: 'img/atractivo-basilica.jpg',
      alt: 'Fachada de la Basílica de la Inmaculada Concepción de Chignahuapan',
      desc: 'La Basílica de la Inmaculada Concepción guarda una de las imágenes marianas bajo techo más grandes de Latinoamérica: una Virgen de 12 metros tallada en cedro por el artesano local José Luis Silva. El templo, de nave amplia y luz cálida, es el centro espiritual del pueblo y el punto de partida de muchas de sus fiestas.',
      tip: 'Entra con calma y recorre el interior sin prisa. La mejor luz para fotografiar la fachada llega por la mañana; durante la fiesta del 8 de diciembre, el atrio se llena de música y devoción.',
      meta: [
        { icon: 'i-pin', text: 'Centro histórico, junto a la Plaza de Armas' },
        { icon: 'i-church', text: 'Virgen monumental de cedro' },
        { icon: 'i-calendar', text: 'Fiesta patronal: 8 de diciembre' },
      ],
    },
    kiosco: {
      tag: 'Cultura',
      tagClass: 'tag-culture',
      kicker: 'Único en México',
      title: 'Kiosco mudéjar',
      img: 'img/atractivo-kiosco.jpg',
      alt: 'Kiosco mudéjar de madera en la Plaza de Armas de Chignahuapan',
      desc: 'Construido a principios del siglo XX, el kiosco de la Plaza de Armas es una pieza única en México: madera, arcos mudéjares, color y una fuente que ocupa su centro. Más que un monumento, es la sala de estar del pueblo, donde se cruzan las conversaciones, las bandas de viento y el olor a pan recién hecho.',
      tip: 'Visítalo al anochecer, cuando la iluminación tiñe la madera de ámbar. Tómate un café en los portales y observa la plaza desde afuera: la mejor foto está a ras de suelo, con el kiosco y las montañas al fondo.',
      meta: [
        { icon: 'i-pin', text: 'Plaza de Armas, centro histórico' },
        { icon: 'i-clock', text: 'Abierto todo el día' },
        { icon: 'i-sparkles', text: 'Fotografía nocturna imperdible' },
      ],
    },
    termales: {
      tag: 'Bienestar',
      tagClass: 'tag-wellness',
      kicker: 'Agua que abraza',
      title: 'Aguas termales de Tenextla',
      img: 'img/atractivo-termales.jpg',
      alt: 'Albercas de aguas termales rodeadas de bosque en Chignahuapan',
      desc: 'En el barrio de Tenextla, el agua brota del manantial a unos 51 °C y se enfría en albercas rodeadas de árboles. Es el plan perfecto para cerrar un día de caminata: el contraste entre el aire fresco de la sierra y el agua caliente es parte del ritual.',
      tip: 'Lleva traje de baño, toalla y ropa de cambio. Hidrátate y no permanezcas demasiado tiempo en el agua más caliente; alterna con descansos para disfrutar más la experiencia.',
      meta: [
        { icon: 'i-pin', text: 'Barrio de Tenextla' },
        { icon: 'i-thermo', text: 'Manantial a 51 °C' },
        { icon: 'i-heart', text: 'Ideal después de caminar' },
      ],
    },
    cascada: {
      tag: 'Aventura',
      tagClass: 'tag-adventure',
      kicker: '200 metros de vértigo',
      title: 'Salto de Quetzalapan',
      img: 'img/atractivo-cascada.jpg',
      alt: 'Caída de agua del Salto de Quetzalapan entre paredes de roca',
      desc: 'El Salto de Quetzalapan es una de las caídas de agua más altas de Puebla, con cerca de 200 metros entre paredes de roca y vegetación. Alrededor hay senderos, miradores, un puente colgante y tirolesa: la versión más activa de la Sierra Norte.',
      tip: 'Usa calzado con buen agarre y lleva impermeable en temporada de lluvias. Si te animas a la tirolesa o al puente colgante, guarda el teléfono en una bolsa con cierre: el viento y la humedad son intensos.',
      meta: [
        { icon: 'i-pin', text: 'A 8 km del centro de Chignahuapan' },
        { icon: 'i-mountain', text: 'Miradores y senderos' },
        { icon: 'i-sparkles', text: 'Tirolesa y puente colgante' },
      ],
    },
    esferas: {
      tag: 'Artesanía',
      tagClass: 'tag-craft',
      kicker: 'El arte que ilumina',
      title: 'Talleres de esferas',
      img: 'img/atractivo-esferas.jpg',
      alt: 'Estantes llenos de esferas navideñas artesanales en un taller de Chignahuapan',
      desc: 'Chignahuapan produce más de 70 millones de esferas al año y reúne a más de 200 talleres, en su mayoría familiares. El proceso combina vidrio soplado, baño de plata, pintura a mano y paciencia. Muchos talleres abren sus puertas para que veas el trabajo y pintes tu propia pieza.',
      tip: 'Compra directo al artesano y pregunta por la experiencia de pintar una esfera. En octubre y noviembre la actividad se intensifica; reserva con anticipación si visitas en fin de semana.',
      meta: [
        { icon: 'i-clock', text: 'Visitas durante todo el año' },
        { icon: 'i-ornament', text: 'Más de 200 talleres' },
        { icon: 'i-sparkles', text: 'Temporada alta: octubre a diciembre' },
      ],
    },
  };

  const modal = $('#attraction-modal');
  const modalPanel = $('.modal-panel', modal);
  const modalClose = $('.modal-close', modal);
  const modalImg = $('#modal-img');
  const modalTag = $('#modal-tag');
  const modalKicker = $('#modal-kicker');
  const modalTitle = $('#modal-title');
  const modalDesc = $('#modal-desc');
  const modalTip = $('#modal-tip');
  const modalMeta = $('#modal-meta');
  let modalFocus = null;

  function openAttraction(key) {
    const data = attractions[key];
    if (!data || !modal) return;

    modalFocus = document.activeElement;
    modalImg.src = data.img;
    modalImg.alt = data.alt;
    modalTag.className = `tag ${data.tagClass}`;
    modalTag.textContent = data.tag;
    modalKicker.textContent = data.kicker;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.desc;
    modalTip.textContent = data.tip;

    modalMeta.replaceChildren();
    data.meta.forEach((item) => {
      const li = document.createElement('li');
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'icon');
      svg.setAttribute('aria-hidden', 'true');
      const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      use.setAttribute('href', `#${item.icon}`);
      svg.appendChild(use);
      const span = document.createElement('span');
      span.textContent = item.text;
      li.append(svg, span);
      modalMeta.appendChild(li);
    });

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    syncBodyLock();
    window.setTimeout(() => modalClose?.focus(), 60);
  }

  function closeAttraction() {
    if (!modal?.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    syncBodyLock();
    if (modalFocus && typeof modalFocus.focus === 'function') modalFocus.focus();
  }

  $$('[data-attraction]').forEach((trigger) => {
    trigger.addEventListener('click', () => openAttraction(trigger.dataset.attraction));
  });

  $$('[data-close-modal]', modal).forEach((trigger) => {
    trigger.addEventListener('click', closeAttraction);
  });

  /* ----------------------------------------------------------
     Filtros de atractivos
  ---------------------------------------------------------- */
  const attractionGrid = $('#attraction-grid');
  const filterButtons = $$('.filter');
  const attractionCards = $$('.attraction-card', attractionGrid);

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });

      attractionGrid.classList.toggle('is-filtered', filter !== 'todos');

      attractionCards.forEach((card) => {
        const visible = filter === 'todos' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !visible);
      });
    });
  });

  /* ----------------------------------------------------------
     Taller virtual de esferas (canvas)
  ---------------------------------------------------------- */
  const canvas = $('#ornament-canvas');
  const ctx = canvas?.getContext('2d');

  const COLORS = {
    crimson: { base: '#a82229', light: '#d45250', dark: '#5a0d14' },
    midnight: { base: '#1c3b57', light: '#416b88', dark: '#0b1f30' },
    forest: { base: '#1f5a45', light: '#438b6e', dark: '#0a2b20' },
    gold: { base: '#c58a2a', light: '#ecc56e', dark: '#774b0f' },
    snow: { base: '#f2eee4', light: '#ffffff', dark: '#b6b0a1' },
    purple: { base: '#6a3e7a', light: '#9a6cab', dark: '#371c43' },
    pink: { base: '#c13b62', light: '#e37493', dark: '#731a35' },
    lagoon: { base: '#1e7a78', light: '#4ba9a4', dark: '#0b3f3e' },
  };

  const ACCENTS = {
    gold: '#e8b85b',
    silver: '#d9d7ce',
    red: '#c4453c',
    green: '#4e9b78',
  };

  const SHAPE_LABELS = { round: 'Redonda', drop: 'Lágrima', bell: 'Campana', onion: 'Diamante' };
  const FINISH_LABELS = { mirror: 'Espejo', matte: 'Mate', glitter: 'Escarchado' };
  const ACCENT_LABELS = { gold: 'Oro', silver: 'Plata', red: 'Rojo', green: 'Verde' };

  const ornamentState = {
    shape: 'round',
    color: 'crimson',
    finish: 'mirror',
    pattern: 'waves',
    accent: 'gold',
    text: 'Chignahuapan',
  };

  const CANVAS_W = 760;
  const CANVAS_H = 900;
  const CX = 380;
  const CY = 470;

  const SHAPE_TOP = { round: 248, drop: 198, bell: 225, onion: 190 };

  function seededRandom(seed) {
    let value = seed % 4294967296;
    return () => {
      value = (value * 1664525 + 1013904223) % 4294967296;
      return value / 4294967296;
    };
  }

  function stateSeed() {
    const source = [
      ornamentState.shape,
      ornamentState.color,
      ornamentState.finish,
      ornamentState.pattern,
      ornamentState.accent,
      ornamentState.text,
    ].join('|');
    let hash = 2166136261;
    for (let i = 0; i < source.length; i += 1) {
      hash ^= source.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function traceShape(context, shape) {
    context.beginPath();
    if (shape === 'drop') {
      context.moveTo(CX, 198);
      context.bezierCurveTo(CX + 68, 282, CX + 222, 382, CX + 222, 508);
      context.bezierCurveTo(CX + 222, 632, CX + 128, 716, CX, 716);
      context.bezierCurveTo(CX - 128, 716, CX - 222, 632, CX - 222, 508);
      context.bezierCurveTo(CX - 222, 382, CX - 68, 282, CX, 198);
      context.closePath();
    } else if (shape === 'bell') {
      context.moveTo(CX - 92, 226);
      context.bezierCurveTo(CX - 124, 308, CX - 182, 424, CX - 204, 586);
      context.bezierCurveTo(CX - 216, 674, CX - 148, 718, CX, 718);
      context.bezierCurveTo(CX + 148, 718, CX + 216, 674, CX + 204, 586);
      context.bezierCurveTo(CX + 182, 424, CX + 124, 308, CX + 92, 226);
      context.bezierCurveTo(CX + 44, 216, CX - 44, 216, CX - 92, 226);
      context.closePath();
    } else if (shape === 'onion') {
      context.moveTo(CX, 190);
      context.bezierCurveTo(CX + 88, 252, CX + 224, 360, CX + 224, 482);
      context.bezierCurveTo(CX + 224, 588, CX + 132, 656, CX, 724);
      context.bezierCurveTo(CX - 132, 656, CX - 224, 588, CX - 224, 482);
      context.bezierCurveTo(CX - 224, 360, CX - 88, 252, CX, 190);
      context.closePath();
    } else {
      context.arc(CX, CY, 222, 0, Math.PI * 2);
      context.closePath();
    }
  }

  function drawStar(x, y, radius, color, alpha = 1, points = 5) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i += 1) {
      const r = i % 2 === 0 ? radius : radius * 0.43;
      const angle = (Math.PI / points) * i - Math.PI / 2;
      const px = x + Math.cos(angle) * r;
      const py = y + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSparkle(x, y, radius, color, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.quadraticCurveTo(x + radius * 0.16, y - radius * 0.16, x + radius, y);
    ctx.quadraticCurveTo(x + radius * 0.16, y + radius * 0.16, x, y + radius);
    ctx.quadraticCurveTo(x - radius * 0.16, y + radius * 0.16, x - radius, y);
    ctx.quadraticCurveTo(x - radius * 0.16, y - radius * 0.16, x, y - radius);
    ctx.fill();
    ctx.restore();
  }

  function drawSnowflake(x, y, radius, color, alpha = 0.8) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.7;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i += 1) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -radius);
      ctx.moveTo(0, -radius * 0.56);
      ctx.lineTo(-radius * 0.22, -radius * 0.74);
      ctx.moveTo(0, -radius * 0.56);
      ctx.lineTo(radius * 0.22, -radius * 0.74);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawFlower(x, y, radius, petalColor, centerColor, alpha = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= alpha;
    for (let i = 0; i < 5; i += 1) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -radius * 0.58, radius * 0.28, radius * 0.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = petalColor;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255,255,255,.16)';
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = centerColor;
    ctx.fill();
    ctx.restore();
  }

  function drawPattern(pattern, accent, random, baseIsLight) {
    const alpha = baseIsLight ? 0.72 : 0.82;

    if (pattern === 'waves') {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.globalAlpha = alpha;
      for (let row = 0; row < 6; row += 1) {
        const baseY = 292 + row * 62;
        ctx.beginPath();
        for (let x = 140; x <= 620; x += 6) {
          const y = baseY + Math.sin((x + row * 22) / 27) * 12;
          if (x === 140) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = accent;
      for (let i = 0; i < 24; i += 1) {
        const x = 170 + random() * 420;
        const y = 265 + random() * 400;
        ctx.beginPath();
        ctx.arc(x, y, 1.6 + random() * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (pattern === 'stars') {
      const positions = [
        [270, 310, 16],
        [355, 272, 10],
        [455, 322, 18],
        [505, 405, 11],
        [242, 420, 12],
        [352, 425, 8],
        [446, 500, 14],
        [315, 540, 10],
        [502, 570, 16],
        [252, 600, 9],
        [390, 620, 12],
      ];
      positions.forEach(([x, y, r], index) => {
        drawStar(x, y, r, accent, 0.88, index % 3 === 1 ? 4 : 5);
      });
      ctx.save();
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.5;
      for (let i = 0; i < 36; i += 1) {
        ctx.beginPath();
        ctx.arc(150 + random() * 460, 260 + random() * 400, random() * 1.7 + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (pattern === 'snow') {
      const flakes = [
        [275, 310, 24],
        [452, 286, 18],
        [350, 372, 15],
        [520, 430, 22],
        [245, 480, 17],
        [400, 520, 25],
        [295, 600, 18],
        [505, 618, 15],
      ];
      flakes.forEach(([x, y, r]) => drawSnowflake(x, y, r, accent, 0.78));
      ctx.save();
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < 42; i += 1) {
        ctx.beginPath();
        ctx.arc(150 + random() * 460, 250 + random() * 430, random() * 1.8 + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (pattern === 'stripes') {
      ctx.save();
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.38;
      ctx.lineWidth = 9;
      for (let i = -8; i < 12; i += 1) {
        const offset = i * 52;
        ctx.beginPath();
        ctx.moveTo(140 + offset, 760);
        ctx.lineTo(360 + offset, 200);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.4;
      for (let i = -9; i < 13; i += 1) {
        const offset = i * 52 + 26;
        ctx.beginPath();
        ctx.moveTo(140 + offset, 760);
        ctx.lineTo(360 + offset, 200);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (pattern === 'flower') {
      drawFlower(300, 345, 50, accent, '#f0d089', 0.9);
      drawFlower(470, 455, 40, accent, '#f0d089', 0.82);
      drawFlower(310, 560, 35, accent, '#f0d089', 0.78);
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(330, 390);
      ctx.bezierCurveTo(380, 420, 405, 415, 438, 445);
      ctx.moveTo(325, 520);
      ctx.bezierCurveTo(340, 492, 330, 478, 318, 476);
      ctx.stroke();
      ctx.restore();
    }

    if (pattern === 'none') {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = accent;
      for (let i = 0; i < 18; i += 1) {
        ctx.beginPath();
        ctx.arc(180 + random() * 400, 280 + random() * 360, random() * 1.4 + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function drawDedication(baseIsLight, accent) {
    const text = ornamentState.text.trim();
    if (!text) return;

    const color = baseIsLight ? '#765017' : '#f6e4b7';
    const maxWidth = 320;
    let fontSize = 31;

    ctx.save();
    ctx.font = `italic 500 ${fontSize}px Fraunces, Georgia, serif`;
    while (ctx.measureText(text).width > maxWidth && fontSize > 18) {
      fontSize -= 1;
      ctx.font = `italic 500 ${fontSize}px Fraunces, Georgia, serif`;
    }

    const textY = 592;
    const width = ctx.measureText(text).width;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    if (!baseIsLight) {
      ctx.shadowColor = 'rgba(0,0,0,.4)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
    }
    ctx.fillText(text, CX, textY);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1;
    const halfGap = Math.max(44, width / 2 + 22);
    ctx.beginPath();
    ctx.moveTo(CX - halfGap - 30, textY);
    ctx.lineTo(CX - halfGap, textY);
    ctx.moveTo(CX + halfGap, textY);
    ctx.lineTo(CX + halfGap + 30, textY);
    ctx.stroke();

    const diamondY = textY - 37;
    ctx.beginPath();
    ctx.moveTo(CX, diamondY - 4);
    ctx.lineTo(CX + 5, diamondY);
    ctx.lineTo(CX, diamondY + 4);
    ctx.lineTo(CX - 5, diamondY);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    drawSparkle(CX - 48, textY, 3.5, accent, 0.5);
    drawSparkle(CX + 48, textY, 3.5, accent, 0.5);
  }

  function drawOrnament(shine = 0) {
    if (!ctx || !canvas) return;

    const palette = COLORS[ornamentState.color] || COLORS.crimson;
    const accent = ACCENTS[ornamentState.accent] || ACCENTS.gold;
    const baseIsLight = ornamentState.color === 'snow';
    const random = seededRandom(stateSeed());
    const topY = SHAPE_TOP[ornamentState.shape] || 248;

    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    /* Fondo */
    const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    bg.addColorStop(0, '#04140f');
    bg.addColorStop(0.48, '#0a2a21');
    bg.addColorStop(1, '#04130f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const backdropGlow = ctx.createRadialGradient(CX, 380, 40, CX, 420, 380);
    backdropGlow.addColorStop(0, 'rgba(37, 111, 85, .4)');
    backdropGlow.addColorStop(0.55, 'rgba(16, 63, 48, .18)');
    backdropGlow.addColorStop(1, 'rgba(4, 19, 15, 0)');
    ctx.fillStyle = backdropGlow;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const goldGlow = ctx.createRadialGradient(CX - 70, 330, 20, CX, 390, 310);
    goldGlow.addColorStop(0, 'rgba(232, 184, 91, .09)');
    goldGlow.addColorStop(1, 'rgba(232, 184, 91, 0)');
    ctx.fillStyle = goldGlow;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    /* Marco y polvo de estrellas */
    ctx.save();
    ctx.strokeStyle = 'rgba(232,184,91,.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(22, 22, CANVAS_W - 44, CANVAS_H - 44, 26);
    else ctx.rect(22, 22, CANVAS_W - 44, CANVAS_H - 44);
    ctx.stroke();

    ctx.fillStyle = 'rgba(247,242,231,.5)';
    for (let i = 0; i < 44; i += 1) {
      const x = 40 + random() * (CANVAS_W - 80);
      const y = 50 + random() * 620;
      const r = random() * 1.1 + 0.25;
      ctx.globalAlpha = 0.2 + random() * 0.5;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    /* Sombra en el suelo */
    ctx.save();
    const floorShadow = ctx.createRadialGradient(CX, 775, 20, CX, 775, 270);
    floorShadow.addColorStop(0, 'rgba(0,0,0,.5)');
    floorShadow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = floorShadow;
    ctx.beginPath();
    ctx.ellipse(CX, 775, 275, 42, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(232,184,91,.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(CX, 770, 210, 24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    /* Cordón */
    const cord = ctx.createLinearGradient(CX, 46, CX, topY);
    cord.addColorStop(0, 'rgba(232,184,91,.1)');
    cord.addColorStop(0.55, 'rgba(232,184,91,.6)');
    cord.addColorStop(1, 'rgba(232,184,91,.75)');
    ctx.save();
    ctx.strokeStyle = cord;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(CX, 48);
    ctx.lineTo(CX, topY - 54);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(CX, 48, 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(232,184,91,.55)';
    ctx.stroke();
    ctx.restore();

    /* Cuerpo de la esfera */
    ctx.save();
    traceShape(ctx, ornamentState.shape);
    ctx.clip();

    const body = ctx.createRadialGradient(CX - 82, CY - 96, 24, CX, CY, 335);
    body.addColorStop(0, palette.light);
    body.addColorStop(0.38, palette.base);
    body.addColorStop(1, palette.dark);
    ctx.fillStyle = body;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    const edgeShade = ctx.createRadialGradient(CX, CY, 105, CX, CY, 318);
    edgeShade.addColorStop(0, 'rgba(0,0,0,0)');
    edgeShade.addColorStop(0.78, 'rgba(0,0,0,.06)');
    edgeShade.addColorStop(1, baseIsLight ? 'rgba(60,50,30,.22)' : 'rgba(0,0,0,.48)');
    ctx.fillStyle = edgeShade;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    if (ornamentState.color === 'snow') {
      const snowShade = ctx.createLinearGradient(CX - 200, 260, CX + 200, 700);
      snowShade.addColorStop(0, 'rgba(255,255,255,.7)');
      snowShade.addColorStop(1, 'rgba(191,184,168,.24)');
      ctx.fillStyle = snowShade;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    }

    drawPattern(ornamentState.pattern, accent, random, baseIsLight);

    /* Diamantina */
    ctx.save();
    for (let i = 0; i < 58; i += 1) {
      const x = 148 + random() * 464;
      const y = 248 + random() * 430;
      if (random() > 0.62) {
        drawSparkle(x, y, 2 + random() * 4.2, accent, 0.5 + random() * 0.45);
      } else {
        ctx.globalAlpha = 0.35 + random() * 0.45;
        ctx.fillStyle = random() > 0.4 ? accent : 'rgba(255,255,255,.9)';
        ctx.beginPath();
        ctx.arc(x, y, 0.7 + random() * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    /* Textura mate o escarchada */
    if (ornamentState.finish === 'matte') {
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      for (let i = 0; i < 900; i += 1) {
        const x = 150 + random() * 460;
        const y = 240 + random() * 460;
        ctx.globalAlpha = random() * 0.05;
        ctx.fillRect(x, y, 1.2, 1.2);
      }
      ctx.restore();
    }

    if (ornamentState.finish === 'glitter') {
      ctx.save();
      for (let i = 0; i < 90; i += 1) {
        const x = 150 + random() * 460;
        const y = 240 + random() * 440;
        ctx.globalAlpha = 0.35 + random() * 0.55;
        ctx.fillStyle = random() > 0.3 ? accent : '#ffffff';
        ctx.beginPath();
        ctx.arc(x, y, 0.8 + random() * 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    /* Dedicatoria */
    drawDedication(baseIsLight, accent);

    /* Brillos finales */
    ctx.save();
    const gloss = ctx.createRadialGradient(CX - 92, CY - 122, 5, CX - 92, CY - 122, 190);
    const glossAlpha =
      ornamentState.finish === 'mirror' ? 0.52 : ornamentState.finish === 'glitter' ? 0.32 : 0.18;
    gloss.addColorStop(0, `rgba(255,255,255,${glossAlpha})`);
    gloss.addColorStop(0.45, `rgba(255,255,255,${glossAlpha * 0.28})`);
    gloss.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gloss;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    if (ornamentState.finish === 'mirror') {
      ctx.strokeStyle = 'rgba(255,255,255,.16)';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(CX - 95, CY - 128, 74, 36, -0.55, Math.PI * 0.95, Math.PI * 1.82);
      ctx.stroke();

      const reflection = ctx.createLinearGradient(0, 620, 0, 720);
      reflection.addColorStop(0, 'rgba(255,255,255,0)');
      reflection.addColorStop(0.5, 'rgba(255,255,255,.1)');
      reflection.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = reflection;
      ctx.beginPath();
      ctx.ellipse(CX + 40, 650, 145, 60, -0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    /* Borde luminoso */
    ctx.save();
    traceShape(ctx, ornamentState.shape);
    ctx.strokeStyle = 'rgba(255,255,255,.24)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.restore(); /* fin del clip */

    /* Tapa y argolla */
    ctx.save();
    const capTop = topY - 28;
    const capGradient = ctx.createLinearGradient(CX - 22, capTop, CX + 22, capTop + 26);
    capGradient.addColorStop(0, '#f2d391');
    capGradient.addColorStop(0.45, '#c58a2a');
    capGradient.addColorStop(1, '#7f5314');
    ctx.fillStyle = capGradient;

    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(CX - 22, capTop, 44, 26, 5);
    else ctx.rect(CX - 22, capTop, 44, 26);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.32)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(50,31,7,.4)';
    ctx.beginPath();
    ctx.moveTo(CX - 22, capTop + 9);
    ctx.lineTo(CX + 22, capTop + 9);
    ctx.stroke();

    ctx.strokeStyle = '#d8a949';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(CX, capTop - 12, 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.beginPath();
    ctx.ellipse(CX - 8, capTop + 7, 5, 2.4, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* Firma inferior */
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(232,184,91,.62)';
    ctx.font = '600 11px Manrope, system-ui, sans-serif';
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '4px';
    ctx.fillText('CHIGNAHUAPAN · PUEBLA', CX, 846);
    if (ctx.letterSpacing !== undefined) ctx.letterSpacing = '0px';

    ctx.fillStyle = 'rgba(247,242,231,.25)';
    ctx.font = '400 10px Manrope, system-ui, sans-serif';
    ctx.fillText('PUEBLO MÁGICO · DISEÑO ARTESANAL', CX, 866);
    ctx.restore();

    /* Destello al hacer clic */
    if (shine > 0) {
      const eased = 1 - Math.pow(1 - shine, 3);
      ctx.save();
      ctx.globalAlpha = 1 - shine;
      const flash = ctx.createRadialGradient(CX - 40, CY - 80, 10, CX - 40, CY - 80, 420);
      flash.addColorStop(0, 'rgba(255,248,224,.5)');
      flash.addColorStop(0.4, 'rgba(232,184,91,.16)');
      flash.addColorStop(1, 'rgba(232,184,91,0)');
      ctx.fillStyle = flash;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.strokeStyle = ACCENTS[ornamentState.accent] || ACCENTS.gold;
      ctx.lineWidth = 2;
      for (let i = 0; i < 18; i += 1) {
        const angle = (Math.PI * 2 * i) / 18 + 0.12;
        const inner = 258 + eased * 22;
        const outer = inner + 48 + eased * 58;
        ctx.globalAlpha = (1 - shine) * (i % 2 === 0 ? 0.8 : 0.4);
        ctx.beginPath();
        ctx.moveTo(CX + Math.cos(angle) * inner, CY + Math.sin(angle) * inner);
        ctx.lineTo(CX + Math.cos(angle) * outer, CY + Math.sin(angle) * outer);
        ctx.stroke();
      }

      for (let i = 0; i < 16; i += 1) {
        const angle = (Math.PI * 2 * i) / 16 + 0.4;
        const distance = 270 + eased * 76;
        const x = CX + Math.cos(angle) * distance;
        const y = CY + Math.sin(angle) * distance;
        drawSparkle(x, y, 3 + (i % 3) * 2, '#f8e7b9', 1 - shine);
      }
      ctx.restore();
    }
  }

  let shineAnimation = null;

  function animateShine(startTime) {
    const elapsed = (performance.now() - startTime) / 900;
    if (elapsed >= 1) {
      drawOrnament(0);
      shineAnimation = null;
      return;
    }
    drawOrnament(elapsed);
    shineAnimation = window.requestAnimationFrame(() => animateShine(startTime));
  }

  function updateSummary() {
    const summary = $('#ornament-summary');
    if (!summary) return;
    summary.textContent = `${SHAPE_LABELS[ornamentState.shape]} · ${FINISH_LABELS[ornamentState.finish]}`;
  }

  function setActiveOption(groupSelector, attribute, value) {
    $$(groupSelector).forEach((button) => {
      const active = button.dataset[attribute] === value;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  function bindCanvasOption(groupSelector, attribute, onSelect) {
    $$(groupSelector).forEach((button) => {
      button.addEventListener('click', () => {
        const value = button.dataset[attribute];
        if (!value) return;
        onSelect(value);
        updateSummary();
        drawOrnament(0);
      });
    });
  }

  bindCanvasOption('#shape-options [data-shape]', 'shape', (value) => {
    ornamentState.shape = value;
    setActiveOption('#shape-options [data-shape]', 'shape', value);
  });

  bindCanvasOption('#color-options [data-color]', 'color', (value) => {
    ornamentState.color = value;
    setActiveOption('#color-options [data-color]', 'color', value);
  });

  bindCanvasOption('#finish-options [data-finish]', 'finish', (value) => {
    ornamentState.finish = value;
    setActiveOption('#finish-options [data-finish]', 'finish', value);
  });

  bindCanvasOption('#pattern-options [data-pattern]', 'pattern', (value) => {
    ornamentState.pattern = value;
    setActiveOption('#pattern-options [data-pattern]', 'pattern', value);
  });

  bindCanvasOption('#accent-options [data-accent]', 'accent', (value) => {
    ornamentState.accent = value;
    setActiveOption('#accent-options [data-accent]', 'accent', value);
  });

  const ornamentInput = $('#ornament-text');
  const charCount = $('#char-count');

  function updateCharCount() {
    if (!charCount || !ornamentInput) return;
    charCount.textContent = `${ornamentInput.value.length} / 16`;
  }

  ornamentInput?.addEventListener('input', () => {
    ornamentState.text = ornamentInput.value.slice(0, 16);
    if (ornamentInput.value !== ornamentState.text) ornamentInput.value = ornamentState.text;
    updateCharCount();
    drawOrnament(0);
  });

  canvas?.addEventListener('click', () => {
    if (shineAnimation) window.cancelAnimationFrame(shineAnimation);
    shineAnimation = window.requestAnimationFrame(() => animateShine(performance.now()));
  });

  $('#btn-random')?.addEventListener('click', () => {
    const shapes = ['round', 'drop', 'bell', 'onion'];
    const colors = Object.keys(COLORS);
    const finishes = ['mirror', 'matte', 'glitter'];
    const patterns = ['waves', 'stars', 'snow', 'stripes', 'flower', 'none'];
    const accents = Object.keys(ACCENTS);
    const names = ['Chignahuapan', 'Sierra Norte', 'Luz y Vida', 'Navidad', 'Mi pueblo mágico', 'Nueve aguas'];

    const pick = (list) => list[Math.floor(Math.random() * list.length)];

    ornamentState.shape = pick(shapes);
    ornamentState.color = pick(colors);
    ornamentState.finish = pick(finishes);
    ornamentState.pattern = pick(patterns);
    ornamentState.accent = pick(accents);
    ornamentState.text = pick(names);

    setActiveOption('#shape-options [data-shape]', 'shape', ornamentState.shape);
    setActiveOption('#color-options [data-color]', 'color', ornamentState.color);
    setActiveOption('#finish-options [data-finish]', 'finish', ornamentState.finish);
    setActiveOption('#pattern-options [data-pattern]', 'pattern', ornamentState.pattern);
    setActiveOption('#accent-options [data-accent]', 'accent', ornamentState.accent);

    if (ornamentInput) ornamentInput.value = ornamentState.text;
    updateCharCount();
    updateSummary();
    drawOrnament(0);
    showToast('Una esfera nueva, lista para imaginar.');
  });

  $('#btn-reset')?.addEventListener('click', () => {
    Object.assign(ornamentState, {
      shape: 'round',
      color: 'crimson',
      finish: 'mirror',
      pattern: 'waves',
      accent: 'gold',
      text: 'Chignahuapan',
    });

    setActiveOption('#shape-options [data-shape]', 'shape', 'round');
    setActiveOption('#color-options [data-color]', 'color', 'crimson');
    setActiveOption('#finish-options [data-finish]', 'finish', 'mirror');
    setActiveOption('#pattern-options [data-pattern]', 'pattern', 'waves');
    setActiveOption('#accent-options [data-accent]', 'accent', 'gold');

    if (ornamentInput) ornamentInput.value = 'Chignahuapan';
    updateCharCount();
    updateSummary();
    drawOrnament(0);
    showToast('Diseño reiniciado.');
  });

  $('#btn-download')?.addEventListener('click', () => {
    if (!canvas) return;
    drawOrnament(0);
    canvas.toBlob((blob) => {
      if (!blob) {
        showToast('No se pudo generar la imagen. Intenta de nuevo.');
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'esfera-chignahuapan.png';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      showToast('Tu esfera se descargó. ¡A pintarla en Chignahuapan!');
    }, 'image/png');
  });

  updateCharCount();
  updateSummary();
  drawOrnament(0);
  if (document.fonts?.ready) document.fonts.ready.then(() => drawOrnament(0));

  /* ----------------------------------------------------------
     Planificador de rutas
  ---------------------------------------------------------- */
  const PLANS = {
    familiar: [
      {
        title: 'Plaza, kiosco y primera esfera',
        stops: [
          { time: '09:30', title: 'Llegada a la Plaza de Armas', text: 'Desayuno en los portales y primer paseo entre el kiosco, la parroquia y las calles del centro.' },
          { time: '11:00', title: 'Pan de queso en La Inmaculada', text: 'Recoge pan recién horneado y pregunta por la historia de la panadería más famosa del pueblo.' },
          { time: '13:30', title: 'Comida de sierra', text: 'Barbacoa de hoyo, tlacoyos o mole. Deja espacio para el postre y camina después.' },
          { time: '16:00', title: 'Taller de esferas en familia', text: 'Ve el soplado del vidrio y pinta una esfera para llevar a casa. Reserva si viajas en fin de semana.' },
          { time: '18:30', title: 'Laguna al atardecer', text: 'Paseo en lancha y mirador. La luz dorada sobre los nueve manantiales es el cierre perfecto.' },
        ],
      },
      {
        title: 'Basílica, cascada y termales',
        stops: [
          { time: '09:00', title: 'Basílica de la Inmaculada', text: 'Visita la Virgen de cedro de 12 metros y recorre el atrio con calma.' },
          { time: '11:00', title: 'Salto de Quetzalapan', text: 'Miradores y senderos de baja dificultad. Lleva calzado cómodo y agua.' },
          { time: '14:00', title: 'Comida en la sierra', text: 'Trucha, quesadillas y café de olla antes de bajar al pueblo.' },
          { time: '17:00', title: 'Termales de Tenextla', text: 'Un baño caliente para cerrar el día. Lleva traje de baño y toalla.' },
        ],
      },
      {
        title: 'Mercado, compras y Zacatlán',
        stops: [
          { time: '09:30', title: 'Mercado y panadería', text: 'Desayuno local y compra de provisiones: queso, pan y café de la región.' },
          { time: '11:00', title: 'Compra directa de esferas', text: 'Elige piezas en un taller familiar y pregunta cómo conservarlas.' },
          { time: '13:00', title: 'Zacatlán de las Manzanas', text: 'A 25 minutos, pasea por el centro, el reloj floral y sus miradores.' },
          { time: '17:00', title: 'Regreso sin prisa', text: 'Última vuelta por la plaza de Chignahuapan antes de tomar la carretera.' },
        ],
      },
    ],
    romantico: [
      {
        title: 'Plaza, atardecer y cena',
        stops: [
          { time: '10:00', title: 'Café en los portales', text: 'Empieza sin prisa, con un café y el ir y venir de la plaza.' },
          { time: '12:00', title: 'Kiosco y parroquia', text: 'Paseo de la mano por el kiosco mudéjar y la Parroquia de Santiago Apóstol.' },
          { time: '15:00', title: 'Comida con calma', text: 'Reserva una mesa junto a la ventana y comparte pan de queso y mole.' },
          { time: '18:00', title: 'Laguna al atardecer', text: 'Una lancha, la neblina y el cielo cambiando de color sobre el agua.' },
          { time: '20:30', title: 'Cena a la luz de las velas', text: 'Cierra el día en el centro, con una copa y postre de la sierra.' },
        ],
      },
      {
        title: 'Arte, agua y una esfera para dos',
        stops: [
          { time: '09:30', title: 'Basílica temprano', text: 'Entra antes de que lleguen los grupos y descubre la escala de la Virgen de cedro.' },
          { time: '11:00', title: 'Taller de esferas', text: 'Diseña y pinta una esfera juntos. Pregunta por las piezas personalizadas.' },
          { time: '14:00', title: 'Comida en la sierra', text: 'Sabores ahumados y una sobremesa larga entre árboles.' },
          { time: '17:00', title: 'Termales al anochecer', text: 'Agua caliente, aire fresco y el mejor plan para desconectar.' },
        ],
      },
      {
        title: 'Desayuno, miradores y Zacatlán',
        stops: [
          { time: '09:00', title: 'Desayuno en el mercado', text: 'Tamales, atole y fruta fresca antes de salir.' },
          { time: '11:00', title: 'Calles y miradores', text: 'Recorre las fachadas de colores y busca el mirador con vista a la sierra.' },
          { time: '13:00', title: 'Zacatlán y sus sabores', text: 'Manzanas, pan de queso y un paseo por el centro mágico vecino.' },
          { time: '18:00', title: 'Regreso', text: 'Vuelve por la carretera de la sierra con la luz de la tarde.' },
        ],
      },
    ],
    aventura: [
      {
        title: 'Cascada, tirolesa y laguna',
        stops: [
          { time: '08:00', title: 'Salto de Quetzalapan', text: 'Senderismo, miradores y el rugido del agua entre las paredes de roca.' },
          { time: '12:00', title: 'Puente colgante y tirolesa', text: 'Si las condiciones lo permiten, suma una dosis de vértigo a la mañana.' },
          { time: '14:30', title: 'Comida en la sierra', text: 'Recarga energía con trucha y café antes de seguir.' },
          { time: '17:00', title: 'Laguna en lancha', text: 'Cambia el ritmo con una tarde sobre el agua y un atardecer sin prisa.' },
          { time: '19:30', title: 'Cena y descanso', text: 'Vuelve al centro y prueba un pulque curado con moderación.' },
        ],
      },
      {
        title: 'Bosque, termales y pueblo',
        stops: [
          { time: '08:30', title: 'Bosque y cascadas', text: 'Camina con guía local y descubre los rincones verdes de la Sierra Norte.' },
          { time: '13:00', title: 'Comida de campo', text: 'Quesadillas, frijoles y salsa recién hecha.' },
          { time: '15:00', title: 'Termales de Tenextla', text: 'Recupera piernas y espalda en el agua caliente del manantial.' },
          { time: '19:00', title: 'Centro histórico', text: 'Calles iluminadas, kiosco y una última vuelta por la plaza.' },
        ],
      },
      {
        title: 'Amanecer, soplado y regreso',
        stops: [
          { time: '08:00', title: 'Mirador de la sierra', text: 'Madruga por la neblina y el amanecer entre pinos.' },
          { time: '10:30', title: 'Taller de esferas', text: 'Conoce el proceso completo y prueba el soplado con un maestro.' },
          { time: '13:00', title: 'Comida en el pueblo', text: 'Último plato fuerte antes de la carretera.' },
          { time: '16:00', title: 'Zacatlán y regreso', text: 'Parada breve en Zacatlán y vuelta a casa con el tanque lleno de paisaje.' },
        ],
      },
    ],
    cultural: [
      {
        title: 'Centro histórico y oficio',
        stops: [
          { time: '09:30', title: 'Parroquia de Santiago Apóstol', text: 'Arquitectura, retablos y la historia del pueblo que creció entre manantiales.' },
          { time: '11:00', title: 'Kiosco mudéjar', text: 'Lee sus detalles de madera y entiende por qué es único en México.' },
          { time: '13:00', title: 'Comida típica', text: 'Mole poblano, pan de queso y café de olla en el centro.' },
          { time: '15:00', title: 'Taller de esferas', text: 'Sigue el proceso de vidrio soplado, plateado y pintura a mano.' },
          { time: '18:00', title: 'Plaza y portales', text: 'Cierra con la luz de la tarde sobre el kiosco y una compra directa al artesano.' },
        ],
      },
      {
        title: 'Fe, memoria y laguna',
        stops: [
          { time: '09:00', title: 'Basílica de la Inmaculada', text: 'La Virgen monumental de cedro y la historia de su construcción.' },
          { time: '11:30', title: 'Centro cultural y calles', text: 'Pregunta por exposiciones temporales y recorre las casonas del centro.' },
          { time: '14:00', title: 'Comida y sobremesa', text: 'Una pausa larga para escuchar al pueblo.' },
          { time: '16:00', title: 'Laguna y sus leyendas', text: 'Las nueve aguas, el Mictlán y el origen del nombre de Chignahuapan.' },
          { time: '19:00', title: 'Agenda cultural', text: 'Revisa si hay música, taller o festival durante tu visita.' },
        ],
      },
      {
        title: 'Mercado, memoria y Zacatlán',
        stops: [
          { time: '09:00', title: 'Mercado y panadería', text: 'Sabores, oficios y conversaciones del día a día.' },
          { time: '11:00', title: 'Zacatlán histórico', text: 'Reloj floral, exconvento y centro histórico del pueblo vecino.' },
          { time: '14:00', title: 'Comida en Zacatlán', text: 'Manzanas, pan y platillos de la sierra.' },
          { time: '17:00', title: 'Regreso a Chignahuapan', text: 'Última mirada a la laguna antes de despedirse.' },
        ],
      },
    ],
  };

  const STYLE_LABELS = {
    familiar: 'Familiar',
    romantico: 'Romántico',
    aventura: 'Aventura',
    cultural: 'Cultural',
  };

  let plannerDays = 1;
  let plannerStyle = 'familiar';

  const itineraryTitle = $('#itinerary-title');
  const itinerary = $('#itinerary');

  function renderItinerary() {
    if (!itinerary || !itineraryTitle) return;
    const plan = PLANS[plannerStyle].slice(0, plannerDays);
    const styleLabel = STYLE_LABELS[plannerStyle];
    itineraryTitle.textContent =
      plannerDays === 1 ? `Escapada de 1 día · ${styleLabel}` : `${plannerDays} días · ${styleLabel}`;

    itinerary.replaceChildren();
    plan.forEach((day, dayIndex) => {
      const dayWrap = document.createElement('div');
      dayWrap.className = 'itinerary-day';

      if (plannerDays > 1) {
        const dayTitle = document.createElement('h4');
        dayTitle.textContent = `Día ${dayIndex + 1} · ${day.title}`;
        dayWrap.appendChild(dayTitle);
      }

      const list = document.createElement('ol');
      day.stops.forEach((stop, stopIndex) => {
        const item = document.createElement('li');
        item.className = 'itinerary-stop';
        item.style.animationDelay = `${stopIndex * 45}ms`;

        const time = document.createElement('span');
        time.className = 'stop-time';
        time.textContent = stop.time;

        const body = document.createElement('div');
        body.className = 'stop-body';
        const title = document.createElement('h5');
        title.textContent = stop.title;
        const text = document.createElement('p');
        text.textContent = stop.text;
        body.append(title, text);
        item.append(time, body);
        list.appendChild(item);
      });

      dayWrap.appendChild(list);
      itinerary.appendChild(dayWrap);
    });
  }

  $$('#days-selector [data-days]').forEach((button) => {
    button.addEventListener('click', () => {
      plannerDays = Number(button.dataset.days);
      $$('#days-selector [data-days]').forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      renderItinerary();
    });
  });

  $$('#style-selector [data-style]').forEach((button) => {
    button.addEventListener('click', () => {
      plannerStyle = button.dataset.style;
      $$('#style-selector [data-style]').forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      renderItinerary();
    });
  });

  $('#copy-plan')?.addEventListener('click', async () => {
    const plan = PLANS[plannerStyle].slice(0, plannerDays);
    const styleLabel = STYLE_LABELS[plannerStyle];
    const heading =
      plannerDays === 1 ? `Escapada de 1 día · ${styleLabel}` : `${plannerDays} días · ${styleLabel}`;

    const text =
      `${heading} — Chignahuapan, Puebla\n\n` +
      plan
        .map((day, index) => {
          const dayHeading = plannerDays > 1 ? `DÍA ${index + 1} · ${day.title}\n` : '';
          const stops = day.stops.map((stop) => `${stop.time} — ${stop.title}: ${stop.text}`).join('\n');
          return `${dayHeading}${stops}`;
        })
        .join('\n\n');

    const copied = await copyToClipboard(text);
    showToast(copied ? 'Ruta copiada al portapapeles.' : 'No se pudo copiar. Selecciona el texto manualmente.');
  });

  renderItinerary();

  /* ----------------------------------------------------------
     Carrusel de gastronomía
  ---------------------------------------------------------- */
  const foodRail = $('#food-rail');

  function foodStep() {
    const card = foodRail?.querySelector('.food-card');
    if (!card) return 340;
    const gap = Number.parseFloat(getComputedStyle(foodRail).columnGap || '20') || 20;
    return card.getBoundingClientRect().width + gap;
  }

  $('#food-prev')?.addEventListener('click', () => {
    foodRail?.scrollBy({ left: -foodStep(), behavior: smoothBehavior });
  });

  $('#food-next')?.addEventListener('click', () => {
    foodRail?.scrollBy({ left: foodStep(), behavior: smoothBehavior });
  });

  foodRail?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      foodRail.scrollBy({ left: foodStep(), behavior: smoothBehavior });
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      foodRail.scrollBy({ left: -foodStep(), behavior: smoothBehavior });
    }
  });

  let dragging = false;
  let dragStartX = 0;
  let dragStartScroll = 0;

  foodRail?.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse') return;
    dragging = true;
    dragStartX = event.clientX;
    dragStartScroll = foodRail.scrollLeft;
    foodRail.classList.add('is-dragging');
  });

  foodRail?.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const delta = event.clientX - dragStartX;
    if (Math.abs(delta) > 4) {
      event.preventDefault();
      foodRail.scrollLeft = dragStartScroll - delta;
    }
  });

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    foodRail.classList.remove('is-dragging');
  }

  foodRail?.addEventListener('pointerup', endDrag);
  foodRail?.addEventListener('pointercancel', endDrag);
  foodRail?.addEventListener('pointerleave', endDrag);

  /* ----------------------------------------------------------
     Galería y lightbox
  ---------------------------------------------------------- */
  const galleryItems = $$('.gallery-item');
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightbox-img');
  const lightboxCaption = $('#lightbox-caption');
  const lightboxCounter = $('#lightbox-counter');
  const lightboxClose = $('[data-lightbox-close]');
  const lightboxPrev = $('[data-lightbox-prev]');
  const lightboxNext = $('[data-lightbox-next]');
  let lightboxIndex = 0;
  let lightboxFocus = null;

  function fillLightbox(index) {
    if (!galleryItems.length) return;
    lightboxIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[lightboxIndex];
    const thumbnail = item.querySelector('img');
    lightboxImg.src = item.dataset.full;
    lightboxImg.alt = thumbnail?.alt || '';
    lightboxCaption.textContent = item.dataset.caption || '';
    lightboxCounter.textContent = `${lightboxIndex + 1} / ${galleryItems.length}`;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lightboxFocus = document.activeElement;
    fillLightbox(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    syncBodyLock();
    window.setTimeout(() => lightboxClose?.focus(), 60);
  }

  function closeLightbox() {
    if (!lightbox?.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    syncBodyLock();
    if (lightboxFocus && typeof lightboxFocus.focus === 'function') lightboxFocus.focus();
  }

  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => openLightbox(index));
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => fillLightbox(lightboxIndex - 1));
  lightboxNext?.addEventListener('click', () => fillLightbox(lightboxIndex + 1));

  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  let swipeStartX = null;
  lightbox?.addEventListener(
    'touchstart',
    (event) => {
      swipeStartX = event.changedTouches[0]?.clientX ?? null;
    },
    { passive: true }
  );

  lightbox?.addEventListener(
    'touchend',
    (event) => {
      if (swipeStartX === null) return;
      const endX = event.changedTouches[0]?.clientX ?? swipeStartX;
      const delta = endX - swipeStartX;
      if (Math.abs(delta) > 55) {
        if (delta > 0) fillLightbox(lightboxIndex - 1);
        else fillLightbox(lightboxIndex + 1);
      }
      swipeStartX = null;
    },
    { passive: true }
  );

  /* ----------------------------------------------------------
     Teclado global: Escape y foco atrapado
  ---------------------------------------------------------- */
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (lightbox?.classList.contains('is-open')) {
        closeLightbox();
      } else if (modal?.classList.contains('is-open')) {
        closeAttraction();
      } else if (document.body.classList.contains('menu-open')) {
        closeMenu();
        navToggle?.focus();
      }
      return;
    }

    if (lightbox?.classList.contains('is-open')) {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        fillLightbox(lightboxIndex + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        fillLightbox(lightboxIndex - 1);
      } else {
        trapFocus(event, lightbox);
      }
    } else if (modal?.classList.contains('is-open') && modalPanel) {
      trapFocus(event, modalPanel);
    }
  });
})();
