import { useRef } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { projects, projectBySlug, projectPath } from './projects';
import { Arrow, BrowserScreens, ContactFooter, usePageMotion } from './Portfolio';
import { createSpring, pageCurtain } from './motion';

// One featured project, up close. It speaks the homepage's language rather
// than a case-study template's: the two-line heading with its italic second
// line, facts set as plain label lines beside a large intro (as in About),
// and the story as full-width rows on hairlines (as in the capability list
// and the project index). Its static twin is written by seo/staticPages.js.
//
// Motion follows the site's rule that everything has weight: the title's
// letters are set down like blocks of type when the curtain lifts (the hero's
// entrance), the intro lights up as it is read, each row's rule is drawn as it
// arrives, and the screenshot is the same heavy slab that tilts on a spring.

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// "Sense: one board sends…" reads better with its lead-in set apart.
function Lead({ text }) {
  const split = text.indexOf(': ');
  if (split < 1 || split > 28) return text;
  return <><b>{text.slice(0, split)}</b>{text.slice(split)}</>;
}

// Words stay unbroken; each letter is its own block so it can be set down.
function Letters({ text }) {
  return text.split(' ').map((word, w) => <span className="exp-case-word" key={w}>{word.split('').map((char, c) => <span className="exp-letter" key={c}>{char}</span>)}{w < text.split(' ').length - 1 ? ' ' : ''}</span>);
}

function useCaseMotion(root) {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add({ motion: '(prefers-reduced-motion: no-preference)', fine: '(hover: hover) and (pointer: fine)' }, (context) => {
      const select = gsap.utils.selector(root);
      if (!context.conditions.motion || !select('.exp-case-visual').length) return undefined;
      const cleanups = [];

      // The title is set like the hero: each letter drops, lands, and squashes
      // under its own weight; the italic line rises through its mask after.
      const letters = select('.exp-case-title .exp-letter');
      const tagline = select('.exp-case-title em');
      const intro = gsap.timeline({ paused: true, onComplete: () => gsap.set([letters, tagline], { clearProps: 'transform,opacity' }) })
        .fromTo(letters, { yPercent: -80, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.42, ease: 'power2.in', stagger: 0.034 }, 0.06)
        .fromTo(letters, { scaleX: 1.1, scaleY: 0.8 }, { scaleX: 1, scaleY: 1, duration: 0.8, ease: 'elastic.out(1, 0.38)', stagger: 0.034, immediateRender: false }, 0.48)
        .fromTo(tagline, { yPercent: 118, rotation: 3 }, { yPercent: 0, rotation: 0, duration: 0.95, ease: 'expo.out' }, 0.36 + letters.length * 0.02)
        .fromTo(select('.exp-case-facts > div'), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'expo.out' }, '<0.15');
      let alive = true;
      const begin = () => {
        if (!alive) return;
        gsap.delayedCall(Math.max(0, (pageCurtain.revealAt - performance.now()) / 1000), () => alive && intro.play());
      };
      if (pageCurtain.preload) pageCurtain.preload.then(begin); else begin();
      cleanups.push(() => { alive = false; });

      // The intro lights up word by word as it is read.
      gsap.fromTo(select('.exp-case-intro .exp-case-read'), { opacity: 0.22 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: '.exp-case-intro', start: 'top 82%', end: 'bottom 48%', scrub: 0.4 } });

      // The slab drifts as it passes; under a fine pointer it leans after the
      // hand, lifts with a deeper shadow, and sinks when pressed (the project
      // cards' spring, unchanged).
      const visual = select('.exp-case-visual')[0];
      const tilt = visual.querySelector('.exp-project-tilt');
      const shadow = visual.querySelector('.exp-browser-shadow');
      gsap.fromTo(visual.querySelector('.exp-browser-lift'), { yPercent: 8, rotation: -2.5, scale: 0.96 }, { yPercent: -4, rotation: 0.8, scale: 1.02, ease: 'none', scrollTrigger: { trigger: visual, start: 'top bottom', end: 'bottom top', scrub: true } });
      if (context.conditions.fine) {
        const spring = createSpring({ rx: 0, ry: 0, lift: 0 }, { stiffness: 150, damping: 13, mass: 1.3, precision: 0.005 }, ({ rx, ry, lift }) => {
          tilt.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(${lift * 36}px)`;
          shadow.style.opacity = String(clamp(lift, 0, 1));
        });
        let held = false;
        const move = (event) => {
          const box = visual.getBoundingClientRect();
          spring.set({ rx: -((event.clientY - box.top) / box.height - 0.5) * 10, ry: ((event.clientX - box.left) / box.width - 0.5) * 14, lift: held ? 0.3 : 1 });
        };
        const leave = () => { held = false; spring.set({ rx: 0, ry: 0, lift: 0 }); };
        const down = () => { held = true; spring.set({ lift: 0.3 }); };
        const up = () => { if (!held) return; held = false; spring.set({ lift: 1 }); };
        visual.addEventListener('pointermove', move);
        visual.addEventListener('pointerleave', leave);
        visual.addEventListener('pointerdown', down);
        window.addEventListener('pointerup', up);
        cleanups.push(() => {
          spring.stop(); tilt.style.transform = ''; shadow.style.opacity = '';
          visual.removeEventListener('pointermove', move); visual.removeEventListener('pointerleave', leave);
          visual.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up);
        });
      }

      // Each row's rule is drawn as it arrives; a list comes in as a list.
      select('.exp-case-row').forEach((row) => {
        gsap.fromTo(row, { '--rule': 0 }, { '--rule': 1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: row, start: 'top 88%', toggleActions: 'play none none reverse' } });
        const items = row.querySelectorAll('li');
        if (items.length) gsap.from(items, { y: 22, opacity: 0, duration: 0.75, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: items[0], start: 'top 90%', toggleActions: 'play none none reverse' } });
      });
      const next = select('.exp-case-next')[0];
      gsap.fromTo(next, { '--rule': 0 }, { '--rule': 1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: next, start: 'top 92%', toggleActions: 'play none none reverse' } });

      return () => cleanups.forEach((cleanup) => cleanup());
    });
    return () => media.revert();
  }, { scope: root });
}

// Each project is its own page: a fresh mount, so every scroll animation is
// measured against that page and not the one before it.
export default function ProjectRoute() {
  const { slug } = useParams();
  return <ProjectPage key={slug} slug={slug} />;
}

function ProjectPage({ slug }) {
  const root = useRef(null);
  usePageMotion(root, true);
  useCaseMotion(root);
  const project = projectBySlug(slug);
  if (!project) return <Navigate to="/work" replace />;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const { page } = project;

  return <div ref={root} className="exp-page"><main id="main-content" className="exp-archive exp-case" data-tone="ink" tabIndex={-1}>
    <article className="exp-work exp-section-pad">
      <nav className="exp-section-kicker exp-label" aria-label="Breadcrumb"><Link to="/work">← All projects</Link><span>{project.category}</span></nav>

      <h1 className="exp-case-title" aria-label={`${project.title}. ${project.tagline}`}>
        <span className="exp-case-title-line" aria-hidden="true"><Letters text={`${project.title}.`} /></span>
        <span className="exp-line-mask" aria-hidden="true"><em>{project.tagline}</em></span>
      </h1>

      <div className="exp-case-lede">
        <dl className="exp-case-facts exp-label">
          <div><dt>When</dt><dd>{project.year}</dd></div>
          <div><dt>Status</dt><dd>{project.status}</dd></div>
          {project.team && <div><dt>With</dt><dd>{project.team.join(' & ')}</dd></div>}
        </dl>
        <p className="exp-case-intro">{page.intro.split(' ').map((word, index) => <span className="exp-case-read" key={index}>{word} </span>)}</p>
      </div>

      <div className="exp-case-visual" style={{ '--project-color': project.color }}>
        <div className="exp-project-art-label" aria-hidden="true"><span>{project.name}</span><span>{project.mark}</span></div>
        <div className="exp-project-tilt"><div className="exp-browser-lift"><i className="exp-browser-shadow" aria-hidden="true" /><BrowserScreens project={project} /></div></div>
      </div>

      <div className="exp-case-rows">
        {page.sections.map((section) => <section key={section.heading} className="exp-case-row">
          <h2 data-reveal><span className="exp-line-mask"><span>{section.heading}</span></span></h2>
          <div className="exp-case-copy">
            {section.body?.map((paragraph) => <p key={paragraph.slice(0, 32)}>{paragraph}</p>)}
            {section.list && <ul>{section.list.map((item) => <li key={item.slice(0, 32)}><Lead text={item} /></li>)}</ul>}
            {section.after?.map((paragraph) => <p key={paragraph.slice(0, 32)}>{paragraph}</p>)}
            {section.image && <figure className={section.image.small ? 'exp-case-shot is-small' : 'exp-case-shot'}><img src={section.image.src} alt={section.image.alt} width={section.image.width} height={section.image.height} loading="lazy" decoding="async" /></figure>}
          </div>
        </section>)}

        {page.extraImages?.map((image) => <figure key={image.src} className="exp-case-row exp-case-figure">
          <figcaption className="exp-label">{image.alt}</figcaption>
          <img src={image.src} alt="" width={image.width} height={image.height} loading="lazy" decoding="async" />
        </figure>)}

        <section className="exp-case-row">
          <h2 data-reveal><span className="exp-line-mask"><span>Built with</span></span></h2>
          <div className="exp-case-copy">
            <p className="exp-case-stack">{page.stack.join(' / ')}</p>
            {page.links.length > 0 && <div className="exp-case-links">{page.links.map((link) => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="exp-text-link">{link.label} <Arrow /></a>)}</div>}
            {page.note && <p className="exp-case-note">{page.note}</p>}
          </div>
        </section>
      </div>

      <Link to={projectPath(next)} className="exp-case-next">
        <span className="exp-label">Next project</span>
        <span className="exp-case-next-title">{next.title}. <em>{next.tagline}</em></span>
        <Arrow />
      </Link>
    </article>
  </main><ContactFooter /></div>;
}
