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
] as const;

const TRACKED_NAV_SECTIONS = [
  'section-hero',
  'section-chassis',
  'section-optics',
  'section-display',
  'section-configurator',
] as const;

/**
 * Coordinates editorial typography reveals, Act 01 Hero intro, active nav highlighting,
 * and smooth 1-scroll-per-section progression without blocking touch or drag interactions.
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

  // Single-scroll section stepper (1 wheel notch = smoothly advance to next/prev act)
  let scrollTween: gsap.core.Tween | null = null;
  let wheelLockUntil = 0;

  const getSectionElements = (): HTMLElement[] =>
    ACT_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null
    );

  const getNearestSectionIndex = (sections: HTMLElement[]): number => {
    const y = window.scrollY;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < sections.length; i++) {
      const dist = Math.abs(sections[i].offsetTop - y);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  };

  const scrollToSectionIndex = (sections: HTMLElement[], targetIdx: number) => {
    const clamped = Math.max(0, Math.min(sections.length - 1, targetIdx));
    const targetY = sections[clamped].offsetTop;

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
    // Desktop-only 1-scroll stepping (>= 1024px); keep native free scroll on tablet/mobile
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

    // 2. Act 01 Hero staged entrance synchronized with 3D rim-light reveal
    if (window.scrollY < 40) {
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      heroTl
        .fromTo('.hero-reveal-title', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.68, stagger: 0.08 }, 0.18)
        .fromTo('.hero-reveal-body', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, 0.34)
        .fromTo('.hero-reveal-cta', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.56 }, 0.44)
        .fromTo('.hero-reveal-meta', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.52, stagger: 0.06 }, 0.52);
    }

    // 3. Controlled ScrollTrigger editorial reveals for Acts 02-06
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
    scrollTween?.kill();
    ctx.revert();
  };
}
