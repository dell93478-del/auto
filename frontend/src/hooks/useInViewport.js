import { useEffect, useRef, useState } from 'react';

export function useInViewport(options = {}) {
  const { rootMargin = '0px', threshold = 0.15, initial = false } =
    typeof options === 'string' ? { rootMargin: options } : options;

  const ref = useRef(null);
  const [isNear, setIsNear] = useState(initial);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsNear(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsNear(entry.isIntersecting);
      },
      { rootMargin, threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin, threshold]);

  return [ref, isNear];
}
