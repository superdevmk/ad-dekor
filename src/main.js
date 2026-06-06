import 'photoswipe/style.css';
import './styles/intro.css';
import './styles/living.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import emailjs from '@emailjs/browser';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import media from './data/media.json';
import { initIntro } from './intro.js';
import { initLivingSite } from './animations.js';

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const DESKTOP_MQ = window.matchMedia('(min-width: 768px)');

/* ─── Back to top ─── */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  const showAfter = 400;

  const update = () => {
    const visible = window.scrollY > showAfter;
    btn.classList.toggle('is-visible', visible);
    btn.hidden = !visible;
  };

  window.addEventListener('scroll', update, { passive: true });
  update();

  btn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  });
}

/* ─── Header ─── */
function initHeader() {
  const header = document.getElementById('header');
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav');

  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 60);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });

  nav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle?.classList.remove('is-open');
      toggle?.setAttribute('aria-expanded', 'false');
    });
  });
}

function serviceFocalPoint(file = '') {
  if (/imitim|druri/i.test(file)) return 'center 38%';
  if (/led/i.test(file)) return 'center 32%';
  if (/shtylla/i.test(file)) return 'center 28%';
  if (/kamina/i.test(file)) return 'center 40%';
  if (/sims/i.test(file)) return 'center 48%';
  if (/mante|termik/i.test(file)) return 'center 45%';
  if (/hapja|hapje|goja/i.test(file)) return 'center 42%';
  return 'center center';
}

/* ─── Services — madhësi uniforme, crop i fokusuar */
function renderServices() {
  const grid = document.getElementById('services-grid');
  const carousel = document.getElementById('services-carousel');
  if (!grid || !media.services?.length) return;

  const html = media.services
    .map(
      (s, i) => `
    <article class="service-card">
      <div class="service-card-shine" aria-hidden="true"></div>
      <a href="${s.src}" class="service-card-media service-view-link" data-pswp-width="1200" data-pswp-height="900"
         data-cropped="false" id="service-${i}" aria-label="Shiko ${s.title} — foto e plotë">
        <img src="${s.src}" alt="${s.title} — dekorime nga stiropori A&amp;D Dekor" loading="lazy" decoding="async"
          style="object-position: ${serviceFocalPoint(s.file)}" />
        <span class="service-card-hint">Kliko për ta parë</span>
      </a>
      <div class="service-card-body">
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
      </div>
    </article>`
    )
    .join('');

  grid.innerHTML = html;
  carousel.innerHTML = html;

  const servicesRoot = document.getElementById('services');
  bindLightboxSizes(servicesRoot, '.service-view-link');
  initServicesLightbox();
}

/* ─── Lightbox (galeri + llojet) ─── */
let galleryLightbox;
let servicesLightbox;

function bindLightboxSizes(root, linkSelector) {
  if (!root) return;
  root.querySelectorAll(`${linkSelector} img`).forEach((img) => {
    const setSize = () => {
      const link = img.closest(linkSelector);
      if (img.naturalWidth && link) {
        link.dataset.pswpWidth = String(img.naturalWidth);
        link.dataset.pswpHeight = String(img.naturalHeight);
      }
    };
    if (img.complete) setSize();
    else img.addEventListener('load', setSize, { once: true });
  });
}

function initServicesLightbox() {
  if (servicesLightbox) {
    servicesLightbox.destroy();
    servicesLightbox = null;
  }
  servicesLightbox = new PhotoSwipeLightbox({
    gallery: '#services',
    children: 'a.service-view-link',
    pswpModule: () => import('photoswipe'),
    bgOpacity: 0.92,
    padding: { top: 20, bottom: 20, left: 16, right: 16 },
    wheelToZoom: true,
    initialZoomLevel: 'fit',
    secondaryZoomLevel: 2,
  });
  servicesLightbox.init();
}

function layoutGalleryMasonry() {
  const container = document.getElementById('gallery-masonry');
  if (!container || !DESKTOP_MQ.matches) {
    container?.classList.remove('masonry--laid-out');
    container?.style.removeProperty('height');
    container?.querySelectorAll('.gallery-link').forEach((item) => {
      item.style.cssText = '';
    });
    return;
  }

  const items = [...container.querySelectorAll('.gallery-link')];
  const gap = 14;
  const cols = window.innerWidth >= 1200 ? 4 : window.innerWidth >= 992 ? 3 : 2;
  const width = container.clientWidth;
  const colWidth = (width - gap * (cols - 1)) / cols;
  const colHeights = Array(cols).fill(0);

  container.classList.add('masonry--laid-out');
  container.style.position = 'relative';

  items.forEach((item) => {
    const img = item.querySelector('img');
    const ratio = img?.naturalHeight && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1.2;
    const h = colWidth * ratio;
    const col = colHeights.indexOf(Math.min(...colHeights));
    const x = col * (colWidth + gap);
    const y = colHeights[col];

    item.style.cssText = `
      position:absolute;
      left:${x}px;
      top:${y}px;
      width:${colWidth}px;
      margin:0;
    `;
    colHeights[col] += h + gap;
  });

  container.style.height = `${Math.max(...colHeights, 0)}px`;
  refreshGalleryVisibility();
}

function refreshGalleryVisibility() {
  const masonry = document.getElementById('gallery-masonry');
  if (!masonry) return;
  const vh = window.innerHeight;
  masonry.querySelectorAll('.gallery-link').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < vh + 100 && r.bottom > -100) {
      el.classList.add('is-visible');
    }
  });
}

function waitGalleryImages(container) {
  const imgs = [...container.querySelectorAll('img')];
  return Promise.all(
    imgs.map(
      (img) =>
        new Promise((resolve) => {
          if (img.complete) resolve();
          else img.addEventListener('load', resolve, { once: true });
        })
    )
  );
}

function initGalleryCarousel() {
  const track = document.getElementById('gallery-carousel-track');
  const dotsWrap = document.getElementById('gallery-dots');
  const mobileRoot = document.getElementById('gallery-mobile');
  if (!track || !dotsWrap || !mobileRoot) return;

  const slides = [...track.querySelectorAll('.gallery-slide')];
  let index = 0;

  dotsWrap.innerHTML = '';
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'gallery-dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('aria-label', `Fotoja ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const dots = [...dotsWrap.querySelectorAll('.gallery-dot')];

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    const slide = slides[index];
    if (slide) {
      track.scrollTo({ left: slide.offsetLeft - track.offsetLeft, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
    dots.forEach((d, j) => d.classList.toggle('is-active', j === index));
  }

  track.addEventListener(
    'scroll',
    () => {
      const center = track.scrollLeft + track.clientWidth / 2;
      let closest = 0;
      let minDist = Infinity;
      slides.forEach((slide, i) => {
        const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
        const dist = Math.abs(slideCenter - center);
        if (dist < minDist) {
          minDist = dist;
          closest = i;
        }
      });
      if (closest !== index) {
        index = closest;
        dots.forEach((d, j) => d.classList.toggle('is-active', j === index));
      }
    },
    { passive: true }
  );

  mobileRoot.querySelector('.gallery-prev')?.addEventListener('click', () => goTo(index - 1));
  mobileRoot.querySelector('.gallery-next')?.addEventListener('click', () => goTo(index + 1));
}

function renderGallery() {
  const masonry = document.getElementById('gallery-masonry');
  const track = document.getElementById('gallery-carousel-track');
  if (!masonry || !track || !media.gallery?.length) return;

  masonry.innerHTML = media.gallery
    .map((item, i) => {
      const cls = 'gallery-link';
      return `<a href="${item.src}" class="${cls}" data-pswp-width="1200" data-pswp-height="900"
       data-cropped="false" id="gallery-d-${i}" aria-label="${item.alt}">
      <img src="${item.src}" alt="${item.alt}" title="${item.title}" loading="lazy" decoding="async" />
    </a>`;
    })
    .join('');

  track.innerHTML = media.gallery
    .map((item, i) => {
      return `<div class="gallery-slide">
      <a href="${item.src}" class="gallery-link" data-pswp-width="1200" data-pswp-height="900"
         data-cropped="false" id="gallery-m-${i}" aria-label="${item.alt}">
        <img src="${item.src}" alt="${item.alt}" title="${item.title}" loading="lazy" decoding="async" />
      </a>
    </div>`;
    })
    .join('');

  bindLightboxSizes(masonry, '.gallery-link');
  bindLightboxSizes(track, '.gallery-link');

  const revealGalleryLink = (el) => {
    el.classList.add('is-visible');
  };

  const galleryObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          revealGalleryLink(e.target);
          galleryObserver.unobserve(e.target);
        }
      });
    },
    { rootMargin: '80px', threshold: 0.02 }
  );

  masonry.querySelectorAll('.gallery-link').forEach((el) => galleryObserver.observe(el));

  galleryLightbox = new PhotoSwipeLightbox({
    gallery: '#gallery',
    children: 'a.gallery-link',
    pswpModule: () => import('photoswipe'),
    bgOpacity: 0.92,
    padding: { top: 20, bottom: 20, left: 16, right: 16 },
    wheelToZoom: true,
    initialZoomLevel: 'fit',
    secondaryZoomLevel: 2,
  });
  galleryLightbox.init();

  initGalleryCarousel();

  waitGalleryImages(masonry).then(() => {
    layoutGalleryMasonry();
    ScrollTrigger.refresh();
    refreshGalleryVisibility();
  });
}

let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(layoutGalleryMasonry, 150);
});

DESKTOP_MQ.addEventListener('change', layoutGalleryMasonry);

/* ─── GSAP animations ─── */
function initAnimations(afterIntro = false) {
  if (prefersReducedMotion) {
    document.querySelectorAll('.reveal').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  gsap.set('.reveal', { opacity: 0, y: 36 });

  if (afterIntro) {
    gsap.set('.hero .reveal', { opacity: 1, y: 0 });
    gsap.set('.hero-banner', { scale: 1.02, opacity: 1 });
  }

  gsap.to('.hero-banner', {
    scale: 1.08,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.2 },
  });

  if (!afterIntro) {
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    heroTl
      .from('.hero-banner', { scale: 1.12, duration: 1.6, ease: 'power2.out' }, 0)
      .to('.hero-eyebrow', { opacity: 1, y: 0, duration: 0.9 }, 0.35)
      .to('.hero-title', { opacity: 1, y: 0, duration: 1 }, '-=0.6')
      .to('.hero-subtitle', { opacity: 1, y: 0, duration: 0.9 }, '-=0.7')
      .to('.hero-actions', { opacity: 1, y: 0, duration: 0.9 }, '-=0.6');
  }

  gsap.utils.toArray('.reveal').forEach((el) => {
    if (el.closest('.hero')) return;
    if (el.closest('.trust')) return;
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none',
      },
    });
  });

  gsap.from('.trust-pillar', {
    opacity: 0,
    y: 16,
    stagger: 0.07,
    duration: 0.55,
    ease: 'power3.out',
    clearProps: 'transform',
    scrollTrigger: {
      trigger: '.trust-pillars',
      start: 'top 94%',
      once: true,
    },
  });

  gsap.utils.toArray('.service-card').forEach((card, i) => {
    gsap.from(card, {
      opacity: 0,
      y: 32,
      duration: 0.85,
      delay: i * 0.06,
      ease: 'power3.out',
      scrollTrigger: { trigger: card, start: 'top 92%' },
    });
  });
}

/* ─── Stats counters ─── */
function initCounters() {
  const counters = document.querySelectorAll('.stat-number[data-count]');
  if (!counters.length) return;

  counters.forEach((el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';

    const animate = () => {
      if (prefersReducedMotion) {
        el.textContent = target + suffix;
        return;
      }
      gsap.to(
        { val: 0 },
        {
          val: target,
          duration: 2,
          ease: 'power2.out',
          onUpdate() {
            el.textContent = Math.round(this.targets()[0].val) + suffix;
          },
        }
      );
    };

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: animate,
    });
  });
}

/* ─── Contact form (EmailJS) ─── */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  if (!form) return;

  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;

  const rules = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Shkruani emrin tuaj.'),
    phone: (v) => (/^[\d\s+()-]{8,}$/.test(v.trim()) ? '' : 'Numri i telefonit nuk është valid.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Adresa email nuk është valid.'),
    message: (v) => (v.trim().length >= 10 ? '' : 'Mesazhi duhet të ketë të paktën 10 karaktere.'),
  };

  function validate() {
    let valid = true;
    Object.keys(rules).forEach((field) => {
      const input = form.elements[field];
      const group = input?.closest('.form-group');
      const errEl = form.querySelector(`[data-for="${field}"]`);
      const msg = rules[field](input?.value || '');
      group?.classList.toggle('is-invalid', !!msg);
      if (errEl) errEl.textContent = msg;
      if (msg) valid = false;
    });
    return valid;
  }

  form.querySelectorAll('input, textarea').forEach((input) => {
    input.addEventListener('blur', validate);
    input.addEventListener('input', () => {
      const group = input.closest('.form-group');
      if (group?.classList.contains('is-invalid')) validate();
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.className = 'form-status';
    status.textContent = '';

    if (!validate()) {
      status.textContent = 'Ju lutemi korrigjoni fushat e shënuara.';
      status.classList.add('is-error');
      return;
    }

    if (!publicKey || !serviceId || !templateId) {
      status.textContent =
        'Formulari nuk është konfiguruar ende. Shtoni kredencialet EmailJS në skedarin .env (shih .env.example).';
      status.classList.add('is-error');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const btnText = btn.querySelector('.btn-text');
    const btnLoading = btn.querySelector('.btn-loading');
    btn.disabled = true;
    btnText.hidden = true;
    btnLoading.hidden = false;

    const payload = {
      from_name: form.name.value.trim(),
      from_email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      message: form.message.value.trim(),
      to_email: 'a.d.dekor@hotmail.com',
      reply_to: form.email.value.trim(),
    };

    try {
      emailjs.init(publicKey);
      await emailjs.send(serviceId, templateId, payload);
      status.textContent = 'Faleminderit! Mesazhi u dërgua me sukses. Do t’ju kontaktojmë së shpejti.';
      status.classList.add('is-success');
      form.classList.add('is-success');
      form.reset();
    } catch {
      status.textContent = 'Gabim gjatë dërgimit. Provoni përsëri ose na telefononi.';
      status.classList.add('is-error');
    } finally {
      btn.disabled = false;
      btnText.hidden = false;
      btnLoading.hidden = true;
    }
  });
}

document.getElementById('year').textContent = String(new Date().getFullYear());

initHeader();
initBackToTop();
renderServices();
renderGallery();
initCounters();
initContactForm();

const willShowIntro = !sessionStorage.getItem('addekor_intro_seen');

initIntro().then(() => {
  initAnimations(willShowIntro);
  initLivingSite();
  ScrollTrigger.refresh();
  refreshGalleryVisibility();
});
