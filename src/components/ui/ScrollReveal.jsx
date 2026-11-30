import { useEffect, useRef, useState } from 'react';

export function ScrollReveal({
  children,
  variant = 'up',
  delay = 0,
  className = '',
  as: Component = 'div',
}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(() => {
    if (typeof window === 'undefined') return true;
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return !isDesktop || reduced;
  });

  useEffect(() => {
    if (isVisible) return undefined;

    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [isVisible]);

  return (
    <Component
      ref={ref}
      className={`scroll-reveal scroll-reveal--${variant} ${
        isVisible ? 'scroll-reveal--visible' : ''
      } ${className}`.trim()}
      style={{ '--reveal-delay': `${delay}ms` }}
    >
      {children}
    </Component>
  );
}
