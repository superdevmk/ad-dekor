import { gsap } from 'gsap';

const INTRO_KEY = 'addekor_intro_seen';
const INTRO_DURATION_MS = 3000;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * First-visit welcome screen. Auto-dismisses after a few seconds.
 * @returns {Promise<void>}
 */
export function initIntro() {
  return new Promise((resolve) => {
    const intro = document.getElementById('site-intro');
    if (!intro) {
      resolve();
      return;
    }

    if (sessionStorage.getItem(INTRO_KEY)) {
      intro.remove();
      document.documentElement.classList.remove('intro-pending');
      document.documentElement.classList.add('intro-seen');
      document.body.classList.add('site-ready');
      resolve();
      return;
    }

    const main = document.getElementById('main');
    const header = document.getElementById('header');
    let exiting = false;
    let autoTimer;

    document.documentElement.classList.remove('intro-seen');
    document.documentElement.classList.add('intro-pending');
    document.body.classList.add('intro-active');
    intro.setAttribute('aria-hidden', 'false');

    if (!reduced) {
      gsap.set([main, header], { opacity: 0, y: 18 });
    }

    const finish = () => {
      clearTimeout(autoTimer);
      sessionStorage.setItem(INTRO_KEY, '1');
      document.documentElement.classList.remove('intro-pending');
      document.documentElement.classList.add('intro-seen');
      document.body.classList.remove('intro-active', 'is-revealing');
      document.body.classList.add('site-ready');
      intro.remove();
      gsap.set([main, header], { clearProps: 'opacity,transform' });
      window.dispatchEvent(new CustomEvent('addekor:intro-complete'));
      resolve();
    };

    const runExit = () => {
      if (exiting) return;
      exiting = true;
      exitIntro(intro, main, header, finish);
    };

    intro.querySelector('.intro-skip')?.addEventListener('click', runExit);

    const logoWrap = intro.querySelector('.intro-logo-wrap');
    const brand = intro.querySelector('.intro-brand');
    const slogan = intro.querySelector('.intro-slogan');
    const welcome = intro.querySelector('.intro-welcome');

    autoTimer = setTimeout(runExit, reduced ? 2000 : INTRO_DURATION_MS);

    if (reduced) {
      logoWrap?.classList.add('is-visible');
      gsap.set([brand, slogan, welcome], { opacity: 1, y: 0 });
      return;
    }

    logoWrap?.classList.add('is-visible');

    gsap
      .timeline({ defaults: { ease: 'power3.out' } })
      .to(brand, { opacity: 1, duration: 0.75 }, 0.35)
      .to(slogan, { opacity: 1, duration: 0.6 }, '-=0.45')
      .to(welcome, { opacity: 1, y: 0, duration: 0.85 }, '-=0.35');
  });
}

function exitIntro(intro, main, header, onDone) {
  if (intro.classList.contains('is-exiting')) return;
  intro.classList.add('is-exiting');
  document.body.classList.add('is-revealing');

  const inner = intro.querySelector('.intro-inner');

  if (reduced) {
    intro.style.transition = 'opacity 0.4s ease';
    intro.style.opacity = '0';
    if (main) main.style.opacity = '1';
    if (header) header.style.opacity = '1';
    setTimeout(onDone, 420);
    return;
  }

  const tl = gsap.timeline({
    onComplete: onDone,
    defaults: { ease: 'power3.inOut' },
  });

  const heroReveal = main?.querySelectorAll('.hero .reveal');
  const heroBanner = main?.querySelector('.hero-banner');

  tl.to(inner, { opacity: 0, y: -20, duration: 0.45 })
    .to(
      intro.querySelector('.intro-logo-wrap'),
      { scale: 1.06, opacity: 0, duration: 0.4 },
      '-=0.3'
    )
    .to(
      intro,
      {
        opacity: 0,
        scale: 1.02,
        duration: 0.55,
        ease: 'power2.inOut',
      },
      '-=0.2'
    )
    .to(
      [main, header],
      {
        opacity: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.06,
        ease: 'power3.out',
      },
      '-=0.5'
    )
    .set(
      heroReveal || [],
      { opacity: 1, y: 0 },
      '-=0.85'
    )
    .set(heroBanner, { opacity: 1, scale: 1.02 }, '<');
}
