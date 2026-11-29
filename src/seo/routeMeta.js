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
    description: 'All projects by Wasiq Tanveer: an Amazon PPC client console, Nigraan WiFi fall detection, a student paper archive, an attendance PWA and Python automation.',
  },
  '/work/ads-console': {
    title: 'Ads Acceleration Console — Amazon PPC Dashboard | Wasiq Tanveer',
    description: 'An Amazon PPC client console: 15+ reports, a campaign builder, a nightly Amazon Ads, Keepa and Datarova pipeline on Cloudflare, and a Claude MCP server.',
  },
  '/work/nigraan': {
    title: 'Nigraan — WiFi Fall Detection with ESP32-S3 | Wasiq Tanveer',
    description: 'Nigraan detects falls with WiFi alone: ESP32-S3 boards read channel state information, an LSTM spots the fall, and the app calls the patient. FYP in progress.',
  },
  '/work/paper-vault': {
    title: 'Paper Vault — Moderated Exam Paper Archive | Wasiq Tanveer',
    description: 'Paper Vault: students upload past exam papers, moderators approve them, and approved papers become a searchable archive. Built with React and Supabase.',
  },
  '/work/cr-attendance': {
    title: 'CR Attendance — Class Attendance PWA | Wasiq Tanveer',
    description: 'CR Attendance: a phone-first PWA for class representatives to mark attendance in seconds, import rosters from Excel and export styled reports.',
  },
  '/paper': {
    title: 'Paper Lab — Wasiq Tanveer',
    description: 'Paper Lab: an interactive design experiment by Wasiq Tanveer, full stack developer.',
  },
};

export const metaFor = (pathname) => routeMeta[pathname.replace(/\/+$/, '') || '/'] ?? routeMeta['/'];
export const canonicalFor = (pathname) => `${SITE_URL}${pathname.replace(/\/+$/, '') || '/'}`;
