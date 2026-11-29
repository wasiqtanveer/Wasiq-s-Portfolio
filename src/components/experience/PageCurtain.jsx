import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { sound } from './sfx';
import { pageCurtain, mainThreadIdle, ROUTE_SETTLED } from './motion';
import { projects } from './projects';

// Moving between the homepage and the project index is a physical event: the
// same emerald cloth as the first-load preloader drops, names where you are
// going, and heaves back up on the new page. Browser back/forward stays instant.
//
// Every moving part is a Web Animation on transform/opacity, so it runs on the
// compositor: mounting the new page (React, ScrollTrigger, image decode) costs
// a few long main-thread tasks, and none of them can stall the cloth. The lift
// waits until the new page has actually settled, then for a quiet moment, so
// the reveal never shares a frame with heavy work.
const DESTINATIONS = {
  '/': ['Back to', 'the good stuff.'],
  '/work': ['The work.', 'And the play.'],
  ...Object.fromEntries(projects.map((project) => [`/work/${project.slug}`, ['Up close:', `${project.short}.`]])),
};

const OFF = 'translate3d(0, calc(-100% - 23vh), 0)'; // above the screen, hem included
const ON = 'translate3d(0, 0, 0)';
const IN = 'cubic-bezier(0.5, 0, 0.75, 0)'; // falls with weight
const OUT = 'cubic-bezier(0.16, 1, 0.3, 1)'; // type settles
const HEAVE = 'cubic-bezier(0.65, 0, 0.35, 1)'; // the preloader's lift
const READ = 420; // ms the destination stays legible before the lift may start
const SETTLE_CAP = 1600; // never hold the curtain longer than this for a slow page

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()));

export default function PageCurtain() {
  const curtain = useRef(null);
  const navigate = useNavigate();
  // The router hands out a new navigate function on every route change; keep
  // the latest in a ref so the transition is never torn down mid-flight.
  const navigateRef = useRef(navigate);
  useEffect(() => { navigateRef.current = navigate; }, [navigate]);

  useEffect(() => {
    const element = curtain.current;
    const hem = element.querySelector('.exp-curtain-hem');
    const lines = [...element.querySelectorAll('.exp-curtain-line > *')];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let busy = false;
    let alive = true;
    let running = [];
    const play = (node, keyframes, options) => {
      const animation = node.animate(keyframes, { fill: 'forwards', ...options });
      running.push(animation);
      return animation.finished.catch(() => {});
    };
    const reset = () => {
      running.forEach((animation) => animation.cancel());
      running = [];
      element.style.visibility = 'hidden';
      busy = false;
    };

    const go = async (to, path) => {
      busy = true;
      [lines[0].textContent, lines[1].textContent] = DESTINATIONS[path];
      sound.holdWind(2400);
      pageCurtain.hold();
      const settled = Promise.race([new Promise((resolve) => window.addEventListener(ROUTE_SETTLED, resolve, { once: true })), wait(SETTLE_CAP)]);
      element.style.visibility = 'visible';

      if (reduce.matches) {
        await play(element, { opacity: [0, 1], transform: [ON, ON] }, { duration: 160, easing: 'linear' });
        navigateRef.current(to);
        await Promise.all([settled, wait(READ)]);
        pageCurtain.revealAt = performance.now();
        pageCurtain.release();
        await play(element, { opacity: [1, 0], transform: [ON, ON] }, { duration: 240, easing: 'linear' });
        if (alive) reset();
        return;
      }

      // Drop: the curved hem leads and flattens as the cloth lands.
      lines.forEach((line) => play(line, { transform: ['translate3d(0,115%,0)', 'translate3d(0,115%,0)'] }, { duration: 1 }));
      sound.play('curtainDrop');
      play(hem, { transform: ['scaleY(0.75)', 'scaleY(0)'] }, { duration: 520, easing: IN });
      await play(element, { transform: [OFF, ON], opacity: [1, 1] }, { duration: 520, easing: IN });
      if (!alive) return;
      sound.play('curtainLand');
      const landedAt = performance.now();
      navigateRef.current(to); // the new page mounts under the cloth

      // The destination rises into view while the page builds underneath.
      lines.forEach((line, index) => play(line, { transform: ['translate3d(0,115%,0)', 'translate3d(0,0,0)'] }, { duration: 620, delay: index * 70, easing: OUT }));

      // Lift only once the new page is ready, legible time has passed, and the main thread is quiet.
      await settled;
      await wait(Math.max(0, READ - (performance.now() - landedAt)));
      await mainThreadIdle(300);
      await frame();
      if (!alive) return;

      sound.play('curtainLift');
      const options = { duration: 950, easing: HEAVE };
      play(hem, { transform: ['scaleY(0)', 'scaleY(1)', 'scaleY(0.35)'], offset: [0, 0.55, 1] }, options);
      lines.forEach((line, index) => play(line, { transform: ['translate3d(0,0,0)', 'translate3d(0,-70%,0)'], opacity: [1, 0] }, { duration: 520, delay: index * 40, easing: 'cubic-bezier(0.5, 0, 0.75, 0)' }));
      const lifted = play(element, { transform: [ON, OFF] }, options);
      // The new page's entrance starts as its top edge is uncovered.
      setTimeout(() => { pageCurtain.revealAt = performance.now(); pageCurtain.release(); }, 260);
      await lifted;
      if (alive) reset();
    };

    const click = (event) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest?.('a[href]');
      if (!link || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname || !DESTINATIONS[url.pathname]) return;
      // Capture phase: claiming the click here stops the router link from
      // navigating instantly; the curtain navigates once it has landed.
      event.preventDefault();
      if (!busy) go(`${url.pathname}${url.search}${url.hash}`, url.pathname);
    };
    document.addEventListener('click', click, true);
    return () => {
      alive = false;
      document.removeEventListener('click', click, true);
      running.forEach((animation) => animation.cancel());
      if (pageCurtain.preload && busy) pageCurtain.release();
    };
  }, []);

  return <div ref={curtain} className="exp-curtain" aria-hidden="true">
    <p><span className="exp-curtain-line"><span /></span><span className="exp-curtain-line"><em /></span></p>
    <i className="exp-curtain-hem" />
  </div>;
}
