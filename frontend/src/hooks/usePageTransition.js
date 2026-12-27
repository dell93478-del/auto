import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocation } from 'react-router-dom';

// Signing out leaves these at the same moment as the session ends, so they must close at once.
const PRIVATE = /^\/(dashboard|profile|admin)/;
const carIn = (pathname) => /^\/cars\/([\w-]+)$/.exec(pathname)?.[1];
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

// Gives a car's photo a name, so the browser moves and grows it from one page into the next.
function namePhoto(slugs) {
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
  };
  for (const slug of slugs.filter(Boolean)) {
    const photo = [...document.querySelectorAll(`[data-car-photo="${slug}"]`)].find(visible);
    if (photo) {
      photo.style.viewTransitionName = 'car-photo';
      return { photo, clear: () => { photo.style.viewTransitionName = ''; } };
    }
  }
  return { photo: null, clear: () => {} };
}

// The address to show. It follows the real one, but changes inside a browser view transition.
// load(pathname) fetches the next page first, so the transition ends on the page and not on "Loading".
export function usePageTransition(load) {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const current = useRef(shown);
  current.current = shown;

  useLayoutEffect(() => {
    const from = current.current.pathname;
    const to = location.pathname;
    if (from === to) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || still || document.hidden || PRIVATE.test(from)) {
      setShown(location);
      return undefined;
    }

    let replaced = false;
    Promise.race([load(to).catch(() => {}), wait(600)]).then(() => {
      if (replaced) return;
      const before = namePhoto([carIn(to), carIn(from)]);
      let after = before;
      const move = document.startViewTransition(async () => {
        before.clear();
        // The visitor may have moved on while the browser took its picture of the old page.
        if (replaced) return;
        flushSync(() => setShown(location));
        after = namePhoto([carIn(to), carIn(from)]);
        // Give the new photo a moment to be ready, or it would fade in from black.
        if (before.photo) await Promise.race([after.photo?.querySelector('img')?.decode().catch(() => {}), wait(400)]);
      });
      move.ready.catch(() => {}); // a skipped animation still changes the page
      move.finished.catch(() => {}).then(() => after.clear());
    });
    return () => { replaced = true; };
  }, [location, load]);

  // Changes within a page, such as filters in the address, apply straight away.
  return shown.pathname === location.pathname ? location : shown;
}
