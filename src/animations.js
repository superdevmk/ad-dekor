import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Parallax + ambient scroll motion for the main site */
export function initLivingSite() {
  if (reduced) return;

  gsap.utils.toArray('.parallax-layer').forEach((el) => {
    const speed = Number(el.dataset.parallax) || 0.15;
    gsap.to(el, {
      y: () => window.innerHeight * speed,
      ease: 'none',
      scrollTrigger: {
        trigger: el.closest('section') || el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.2,
      },
    });
  });

  const customBg = document.querySelector('.custom .custom-bg');
  if (customBg) {
    gsap.to(customBg, {
      y: 30,
      ease: 'none',
      scrollTrigger: {
        trigger: '.custom',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.2,
      },
    });
  }

  const statsBg = document.querySelector('.stats-bg');
  if (statsBg) {
    gsap.to(statsBg, {
      y: -40,
      ease: 'none',
      scrollTrigger: {
        trigger: '.stats',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
    });
  }

  gsap.utils.toArray('.section--living').forEach((section) => {
    const ambient = section.querySelector('.section-ambient');
    if (!ambient) return;
    gsap.to(ambient, {
      opacity: 0.85,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top 90%',
        end: 'top 30%',
        scrub: 0.8,
      },
    });
  });

  gsap.utils.toArray('.faq-item').forEach((item, i) => {
    gsap.from(item, {
      opacity: 0,
      x: i % 2 === 0 ? -12 : 12,
      duration: 0.7,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: item,
        start: 'top 94%',
        once: true,
      },
    });
  });

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.querySelectorAll('.form-group').forEach((group) => {
      group.addEventListener('focusin', () => group.classList.add('is-focused'));
      group.addEventListener('focusout', () => group.classList.remove('is-focused'));
    });
  }

  gsap.utils.toArray('.stat-item').forEach((item, i) => {
    gsap.from(item, {
      opacity: 0,
      y: 20,
      duration: 0.8,
      delay: i * 0.08,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: item,
        start: 'top 90%',
        once: true,
      },
    });
  });
}
