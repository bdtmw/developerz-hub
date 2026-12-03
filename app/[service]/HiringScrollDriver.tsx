'use client';
import { useEffect, useRef, useState, useCallback } from 'react';

const SECTION_IDS = [
  'hiring-hero',
  'answer', 'trust', 'outcomes', 'capabilities', 'specializations',
  'fit', 'process', 'evaluation', 'proof', 'pricing', 'comparison',
  'developers', 'faq', 'hiring-enquiry',
];

export default function HiringScrollDriver() {
  const [active, setActive] = useState(0);
  const cooldownRef = useRef(false);

  const getIndex = useCallback(() => {
    const mid = window.scrollY + window.innerHeight * 0.4;
    let best = 0;
    let bestDist = Infinity;
    SECTION_IDS.forEach((id, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      const dist = Math.abs(el.getBoundingClientRect().top + window.scrollY - mid);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    return best;
  }, []);

  const scrollTo = useCallback((index: number) => {
    const id = SECTION_IDS[Math.max(0, Math.min(index, SECTION_IDS.length - 1))];
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  useEffect(() => {
    // Animate sections in via IntersectionObserver
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('hs-visible');
      });
    }, { threshold: 0.08 });

    document.querySelectorAll('.hs-animate').forEach(el => obs.observe(el));

    // Track active section on scroll
    const onScroll = () => setActive(getIndex());
    window.addEventListener('scroll', onScroll, { passive: true });

    // Wheel hijack: one wheel event = one section
    const onWheel = (e: WheelEvent) => {
      if (cooldownRef.current) return;
      const idx = getIndex();
      const next = e.deltaY > 0
        ? Math.min(idx + 1, SECTION_IDS.length - 1)
        : Math.max(idx - 1, 0);
      if (next === idx) return;
      cooldownRef.current = true;
      e.preventDefault();
      scrollTo(next);
      setTimeout(() => { cooldownRef.current = false; }, 900);
    };

    // Key navigation
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        scrollTo(getIndex() + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        scrollTo(getIndex() - 1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);

    return () => {
      obs.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
    };
  }, [getIndex, scrollTo]);

  return (
    <nav className="hs-dots" aria-label="Page sections">
      {SECTION_IDS.map((id, i) => (
        <button
          key={id}
          className={`hs-dot${active === i ? ' hs-dot-active' : ''}`}
          onClick={() => scrollTo(i)}
          aria-label={`Go to section ${i + 1}`}
        />
      ))}
    </nav>
  );
}
