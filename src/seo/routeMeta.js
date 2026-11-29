// Per-route search metadata, in one place. Read by the build (vite.config.js,
// which writes each route's static HTML) and by the app (useRouteMeta), so the
// head a crawler fetches and the head after client-side navigation agree.
// Plain data only: this file is imported by Node at build time.

export const SITE_URL = 'https://wasiq-portfolio-delta.vercel.app';
export const OG_IMAGE = `${SITE_URL}/og-image.png`;

export const routeMeta = {
  '/': {
    title: 'Wasiq Tanveer — Full Stack Developer | React, Node.js & Automation',
    description: 'Wasiq Tanveer, full stack developer in Pakistan: React and Node.js web apps, client dashboards, Chrome extensions and Python automation. Open to remote work.',
  },
  '/work': {
    title: 'Projects & Experiments — Wasiq Tanveer, Full Stack Developer',
    description: 'All projects by Wasiq Tanveer: full stack web apps, an Amazon PPC client dashboard, a student paper library, a MERN app, and Python and Slack automation.',
  },
  '/paper': {
    title: 'Paper Lab — Wasiq Tanveer',
    description: 'Paper Lab: an interactive design experiment by Wasiq Tanveer, full stack developer.',
  },
};

export const metaFor = (pathname) => routeMeta[pathname.replace(/\/+$/, '') || '/'] ?? routeMeta['/'];
export const canonicalFor = (pathname) => `${SITE_URL}${pathname.replace(/\/+$/, '') || '/'}`;
