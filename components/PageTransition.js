'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';

export default function PageTransition({ children }) {
  const currentPathname = usePathname();
  const animationContainerRef = useRef(null);
  const prevPathnameRef = useRef(currentPathname);

  useEffect(() => {
    const container = animationContainerRef.current;
    if (!container) return;

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // GSAP context for cleanup
    let ctx = gsap.context(() => {}, container);

    // Initial state to prevent FOUC
    gsap.set(container, {
      opacity: 0,
      y: 30,
      scale: 0.98,
      willChange: 'opacity, transform',
    });

    if (prefersReducedMotion) {
      // Skip animations for reduced motion
      gsap.set(container, { opacity: 1, y: 0, scale: 1 });
      prevPathnameRef.current = currentPathname;
    } else if (prevPathnameRef.current !== currentPathname) {
      // Page transition: animate out, then animate in with overlap
      ctx.add(() => {
        const timeline = gsap.timeline({
          onComplete: () => {
            prevPathnameRef.current = currentPathname;
          },
        });

        // Animate out
        timeline.to(container, {
          opacity: 0,
          y: -30,
          scale: 0.98,
          duration: 0.5,
          ease: 'expo.out',
        });

        // Animate in (start slightly before out animation completes)
        timeline.fromTo(
          container,
          { opacity: 0, y: 30, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            ease: 'expo.inOut',
          },
          '-=0.2' // Overlap by 0.2s for seamless transition
        );
      });
    } else {
      // Initial load: more pronounced animation
      ctx.add(() => {
        gsap.fromTo(
          container,
          { opacity: 0, y: 50, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: 'expo.inOut',
            delay: 0.1,
          }
        );
      });
    }

    // Cleanup animations on unmount
    return () => ctx.revert();
  }, [currentPathname]);

  return (
    <div ref={animationContainerRef} style={{ opacity: 0 }}>
      {children}
    </div>
  );
}