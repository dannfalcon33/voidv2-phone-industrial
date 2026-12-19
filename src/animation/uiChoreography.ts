import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ACT_SECTION_IDS = [
  'section-hero',
  'section-chassis',
  'section-optics',
  'section-identity',
  'section-display',
  'section-configurator',
  'section-footer',
] as const;

const TRACKED_NAV_SECTIONS = [
  'section-hero',
  'section-chassis',
  'section-optics',
  'section-display',
  'section-configurator',
] as const;

/**
 * Coordinates:
 * - First-section 4-step cinematic opening (1. Light beam sweep -> 2. Header drop -> 3. Staggered text -> synced with Step 4 3D phone spin)
 * - ScrollTrigger reveals for sections 2-6
 * - Active navbar indicator
 * - Desktop 1-scroll-per-section stepping (free scroll on tablet/mobile)
 */
export function setupUiChoreography(root: HTMLElement): () => void {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const appShell = document.querySelector<HTMLElement>('.app-shell');

  const setActiveNav = (sectionId: string) => {
    const links = document.querySelectorAll<HTMLAnchorElement>('[data-nav-target]');
    links.forEach((link) => {
      link.dataset.active = link.dataset.navTarget === sectionId ? 'true' : 'false';
    });
  };

  let scrollTween: gsap.core.Tween | null = null;
  let wheelLockUntil = 0;

  const getSectionElements = (): HTMLElement[] =>
    ACT_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );

  const getSectionTargetY = (el: HTMLElement): number => {
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const rectTop = el.getBoundingClientRect().top + window.scrollY;
    return Math.min(Math.max(0, rectTop), maxScroll);
  };

  const getNearestSectionIndex = (sections: HTMLElement[]): number => {
    const y = window.scrollY;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < sections.length; i++) {
      const dist = Math.abs(getSectionTargetY(sections[i]) - y);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const scrollToSectionIndex = (sections: HTMLElement[], targetIdx: number) => {
    const clamped = Math.max(0, Math.min(sections.length - 1, targetIdx));
    const targetY = getSectionTargetY(sections[clamped]);

    scrollTween?.kill();
    if (prefersReducedMotion) {
      window.scrollTo({ top: targetY, behavior: 'auto' });
      return;
    }

    const proxy = { y: window.scrollY };
    scrollTween = gsap.to(proxy, {
      y: targetY,
      duration: 0.78,
      ease: 'power3.inOut',
      overwrite: true,
      onUpdate: () => {
        window.scrollTo(0, proxy.y);
      },
      onComplete: () => {
        scrollTween = null;
      },
    });
  };

  const handleWheel = (e: WheelEvent) => {
    // Desktop-only 1-scroll stepping (>= 1024px); free native scroll on tablet/mobile
    if (e.ctrlKey || e.metaKey || window.innerWidth < 1024) return;
    if (appShell?.dataset.modalOpen === 'true') return;
    if (Math.abs(e.deltaY) < 8) return;

    e.preventDefault();
    const now = performance.now();
    if (now < wheelLockUntil) return;

    const sections = getSectionElements();
    if (sections.length < 2) return;

    const currentIdx = getNearestSectionIndex(sections);
    const direction = e.deltaY > 0 ? 1 : -1;
    const nextIdx = Math.max(0, Math.min(sections.length - 1, currentIdx + direction));
    if (nextIdx === currentIdx) return;

    wheelLockUntil = now + 720;
    scrollToSectionIndex(sections, nextIdx);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (appShell?.dataset.modalOpen === 'true' || window.innerWidth < 1024) return;
    if (e.key !== 'PageDown' && e.key !== 'PageUp') return;

    e.preventDefault();
    const sections = getSectionElements();
    const currentIdx = getNearestSectionIndex(sections);
    const nextIdx = e.key === 'PageDown' ? currentIdx + 1 : currentIdx - 1;
    scrollToSectionIndex(sections, nextIdx);
  };

  window.addEventListener('wheel', handleWheel, { passive: false });
  window.addEventListener('keydown', handleKeyDown);

  let heroIntroUiTl: gsap.core.Timeline | null = null;
  const cancelHeroIntroOnScroll = () => {
    if (heroIntroUiTl && window.scrollY > 24) {
      heroIntroUiTl.progress(1).kill();
      heroIntroUiTl = null;
    }
  };
  window.addEventListener('scroll', cancelHeroIntroOnScroll, { passive: true });

  const ctx = gsap.context(() => {
    // 1. Active navigation feedback across sections (zero React rerenders)
    TRACKED_NAV_SECTIONS.forEach((id) => {
      const sectionEl = document.getElementById(id);
      if (!sectionEl) return;
      ScrollTrigger.create({
        trigger: sectionEl,
        start: 'top 50%',
        end: 'bottom 50%',
        onEnter: () => setActiveNav(id),
        onEnterBack: () => setActiveNav(id),
      });
    });

    if (prefersReducedMotion) return;

    // 2. First-section 4-step opening choreography (Steps 1, 2, 3 — synced with Step 4 3D phone spin)
    if (window.scrollY < 40) {
      const beamEl = document.getElementById('hero-light-beam');
      const navbarEl = document.getElementById('void-navbar');

      heroIntroUiTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // STEP 1: Studio light beam sweeps left -> right across background once preloader clears
      if (beamEl) {
        heroIntroUiTl
          .fromTo(
            beamEl,
            { xPercent: -135, opacity: 0 },
            { xPercent: 145, duration: 0.95, ease: 'power2.inOut' },
            0.35
          )
          .to(beamEl, { opacity: 0.92, duration: 0.3, ease: 'power1.out' }, 0.38)
          .to(beamEl, { opacity: 0, duration: 0.42, ease: 'power1.in' }, 0.88);
      }

      // STEP 2: Header glides smoothly from top to bottom
      if (navbarEl) {
        heroIntroUiTl.fromTo(
          navbarEl,
          { yPercent: -100, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.56, ease: 'power3.out', clearProps: 'transform,opacity' },
          0.95
        );
      }

      // STEP 3: Hero text elements appear one by one (Title -> Kicker -> Body p -> CTA -> Specs)
      heroIntroUiTl
        .fromTo('.hero-reveal-title', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5 }, 1.32)
        .fromTo('.hero-reveal-kicker', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.48 }, 1.52)
        .fromTo('.hero-reveal-body', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.48 }, 1.7)
        .fromTo('.hero-reveal-cta', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.48 }, 1.88)
        .fromTo('.hero-reveal-meta', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.46 }, 2.04);
    }

    // 3. Controlled ScrollTrigger editorial reveals for sections 2-6
    const groups = gsap.utils.toArray<HTMLElement>('.reveal-group');
    groups.forEach((group) => {
      const items = group.querySelectorAll<HTMLElement>('.reveal-item');
      if (!items.length) return;
      gsap.fromTo(
        items,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.62,
          ease: 'power3.out',
          stagger: 0.06,
          scrollTrigger: {
            trigger: group,
            start: 'top 84%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    });
  }, root);

  return () => {
    window.removeEventListener('wheel', handleWheel);
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('scroll', cancelHeroIntroOnScroll);
    scrollTween?.kill();
    heroIntroUiTl?.kill();
    ctx.revert();
  };
}
