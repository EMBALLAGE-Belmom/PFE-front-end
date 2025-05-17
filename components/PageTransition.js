// components/PageTransition.js
'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';

export default function PageTransition({ children }) {
  const currentPathname = usePathname(); // Gets the current URL path
  const animationContainerRef = useRef(null);

  // `contentKey` stores the pathname for which the `displayChildren` are valid.
  // This helps determine if a page transition (path change) has occurred.
  const [contentKey, setContentKey] = useState(currentPathname);
  // `displayChildren` are the actual React nodes being rendered. This state
  // allows us to keep the old page content visible during its exit animation.
  const [displayChildren, setDisplayChildren] = useState(children);

  useEffect(() => {
    if (!animationContainerRef.current) return;

    // This effect triggers when:
    // 1. `currentPathname` changes (user navigates to a new page).
    // 2. `children` prop changes (new page content is passed from layout).

    if (currentPathname !== contentKey) {
      // --- Page Transition Occurring ---
      // `currentPathname` is the new path.
      // `children` (from props) is the new page's content.
      // `displayChildren` (from state) is the old page's content.
      // `contentKey` (from state) is the old path.

      const timeline = gsap.timeline({
        onComplete: () => {
          // 1. Update state to render the new page's content
          setDisplayChildren(children);
          // 2. Update the key to the new pathname
          setContentKey(currentPathname);

          // 3. Animate the new page content in
          //    Ensure the DOM has updated with new `displayChildren` before animating.
          gsap.set(animationContainerRef.current, { opacity: 0, y: 20 }); // Initial state for new content
          gsap.to(animationContainerRef.current, {
            opacity: 1,
            y: 0,
            duration: 0.4, // Animation duration
            delay: 0.05,   // Small delay to allow React to re-render with new children
          });
        },
      });

      // Animate out the old page content (currently `displayChildren`)
      timeline.to(animationContainerRef.current, {
        opacity: 0,
        y: -20, // Example: slide up and fade out
        duration: 0.4,
      });

    } else if (children !== displayChildren) {
      // --- Content Update on Same Page ---
      // Path is the same, but the `children` prop instance has changed.
      // This could be due to HMR or a parent component re-rendering.
      // Simply update the displayed children. A subtle animation could be added here if desired.
      setDisplayChildren(children);
      // If it was animating out, ensure it's visible again.
      gsap.to(animationContainerRef.current, { opacity: 1, y: 0, duration: 0.2 });
    }
  }, [currentPathname, children, contentKey, displayChildren]);

  // Effect for the initial page load animation
  useEffect(() => {
    if (animationContainerRef.current) {
      // `displayChildren` are already set by `useState` with the initial page content.
      // Animate them in.
      gsap.set(animationContainerRef.current, { opacity: 0, y: 20 }); // Start state before animation
      gsap.to(animationContainerRef.current, {
        opacity: 1,
        y: 0,
        duration: 0.4,
        delay: 0.1, // Slight delay for everything to settle on initial load
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array ensures this runs only once on mount

  return (
    // The `animationContainerRef` is the element GSAP will target.
    // `displayChildren` ensures the correct content (old or new) is rendered during transitions.
    // `style={{ opacity: 0 }}` prevents a Flash Of Unstyled Content (FOUC) before the initial animation.
    <div ref={animationContainerRef} style={{ opacity: 0 }}>
      {displayChildren}
    </div>
  );
}
