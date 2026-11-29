// Build-time SEO for a client-rendered app.
//
// The site is a React SPA behind a WebGL preloader: the HTML the server sends
// has an empty #root, so a crawler only finds content if it runs all of the
// JavaScript and waits out the curtain. Google crawled both pages and left them
// out of the index ("Crawled - currently not indexed").
//
// This plugin writes the real content of each route into its HTML as plain,
// semantic markup, plus that route's own title, description, canonical and
// JSON-LD. React's createRoot replaces it on mount, so visitors see the same
// site as before; crawlers, link previews and no-JS readers get the words.
//
// Content comes from the same data the app renders (src/components/experience/
// projects.js, src/siteConfig.js, src/seo/routeMeta.js). The About copy below
// mirrors About() in Portfolio.jsx: change both together.

import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const attrUrl = (url) => esc(url.replace(/%20/g, ' ').replace(/ /g, '%20'));

async function loadData(root) {
  const load = (file) => import(pathToFileURL(path.join(root, file)).href + `?t=${Date.now()}`);
  const [{ projects, experiments, projectBySlug }, site, meta] = await Promise.all([
    load('src/components/experience/projects.js'),
    load('src/siteConfig.js'),
    load('src/seo/routeMeta.js'),
  ]);
  return { projects, experiments, projectBySlug, ...site, ...meta };
}

const ABOUT = [
  'I’m Wasiq. I build the parts you see, the systems you don’t, and the little details that make everything click.',
  'Sometimes that’s a full-stack web app. Sometimes it’s a Chrome extension or an automation that quietly saves someone hours. I like making useful things feel effortless.',
];
const CAPABILITIES = [
  ['Creative development', 'Distinctive websites with thoughtful interaction, expressive motion, and a strong point of view.', 'React, Next.js, GSAP, Three.js'],
  ['Full-stack products', 'From the first interface to the database behind it. Complete web applications, built to be used.', 'Node.js, TypeScript, PostgreSQL, Supabase'],
  ['Tools & automation', 'Custom extensions, integrations, and workflows that take repetitive work off your hands.', 'Python, Chrome Extensions, APIs, GitHub Actions'],
];
const SKILLS = ['React', 'Next.js', 'Node.js', 'Express', 'TypeScript', 'JavaScript', 'PostgreSQL', 'Supabase', 'Cloudflare Workers', 'Cloudflare D1', 'Python', 'Chrome Extensions', 'ESP32', 'Machine Learning', 'MCP', 'GSAP', 'Three.js', 'GitHub Actions', 'Full Stack Development', 'Automation'];

const projectUrl = (item, d) => item.url || (item.slug ? `${d.SITE_URL}/work/${item.slug}` : d.SOCIAL_LINKS.find((link) => link.name === 'GitHub')?.url);

function featuredHtml(d) {
  return d.projects.map((p) => `<article>
<h3><a href="/work/${esc(p.slug)}">${esc(p.title)}</a></h3>
<p><strong>${esc(p.category)}</strong> · ${esc(p.year)} · ${esc(p.status)}</p>
<p>${esc(p.description)}</p>
<p>Built with ${esc(p.tags.join(', '))}. <a href="/work/${esc(p.slug)}">Read about ${esc(p.short)}</a>${p.url ? ` · <a href="${esc(p.url)}" rel="noopener">Visit</a>` : ''}</p>
${p.image ? `<img src="${attrUrl(p.image)}" alt="${esc(p.gallery?.[0]?.alt ?? `${p.title} interface`)}" width="1366" height="650" loading="lazy" decoding="async">` : ''}
</article>`).join('\n');
}

function experimentsHtml(d) {
  return d.experiments.map((e) => `<article>
<h3><a href="${esc(projectUrl(e, d))}" rel="noopener">${esc(e.title)}</a></h3>
<p><strong>${esc(e.type)}</strong></p>
<p>${esc(e.description)}</p>
</article>`).join('\n');
}

function contactHtml(d) {
  const socials = d.SOCIAL_LINKS.map((s) => `<li><a href="${esc(s.url)}" rel="me noopener">${esc(s.name)}</a></li>`).join('');
  return `<section id="contact">
<h2>Contact Wasiq Tanveer</h2>
<p>Have a spark? Let’s make it real. No perfect brief required: a rough idea or a bold what-if is enough to start.</p>
<p>Email: <a href="${esc(d.CONTACT_MAILTO)}">${esc(d.CONTACT_EMAIL)}</a> · Replies ${esc(d.RESPONSE_TIME.toLowerCase())} · ${esc(d.TIMEZONE)}</p>
<ul>${socials}<li><a href="/Wasiq_Tanveer_CV.pdf">CV (PDF)</a></li></ul>
</section>`;
}

const nav = `<header><p><a href="/">wasiq®</a></p><nav aria-label="Main"><a href="/#work">Work</a> · <a href="/work">All projects</a> · <a href="/#about">About</a> · <a href="/#contact">Contact</a></nav></header>`;
const footer = `<footer><p>© ${new Date().getFullYear()} Wasiq Tanveer. Built with intention.</p></footer>`;

function homeBody(d) {
  const total = d.projects.length + d.experiments.length;
  return `<div class="seo-static">${nav}
<main id="main-content">
<h1>Wasiq Tanveer — Full Stack Developer</h1>
<p>Developer and creative problem solver based in Pakistan, building for everywhere. I turn complex ideas into websites, tools, and experiences that feel a little more human: React and Node.js web apps, client dashboards, Chrome extensions and Python automation.</p>
<section id="work">
<h2>Selected work</h2>
<p>${total} projects. Different possibilities.</p>
${featuredHtml(d)}
</section>
<section id="more-work">
<h2>More projects and experiments</h2>
${experimentsHtml(d)}
<p><a href="/work">See the full project index</a></p>
</section>
<section id="about">
<h2>About Wasiq Tanveer</h2>
${ABOUT.map((t) => `<p>${esc(t)}</p>`).join('\n')}
${CAPABILITIES.map(([h, t, s]) => `<h3>${esc(h)}</h3><p>${esc(t)} <em>${esc(s)}</em></p>`).join('\n')}
<p>Skills: ${esc(SKILLS.join(', '))}.</p>
</section>
${contactHtml(d)}
</main>${footer}</div>`;
}

function workBody(d) {
  return `<div class="seo-static">${nav}
<main id="main-content">
<h1>Projects by Wasiq Tanveer: the work, and the play</h1>
<p>Every project in one place: featured full stack products first, then the tools, systems and experiments.</p>
<section>
<h2>Featured projects</h2>
${featuredHtml(d)}
</section>
<section>
<h2>Tools, systems and experiments</h2>
${experimentsHtml(d)}
</section>
${contactHtml(d)}
</main>${footer}</div>`;
}

function projectBody(p, d) {
  const pg = p.page;
  const i = d.projects.indexOf(p);
  const next = d.projects[(i + 1) % d.projects.length];
  const shots = (p.gallery ?? [{ src: p.image, alt: `${p.title} interface` }]).map((g) => `<img src="${attrUrl(g.src)}" alt="${esc(g.alt)}" loading="lazy" decoding="async">`).join('\n');
  const sections = pg.sections.map((sec) => `<section><h2>${esc(sec.heading)}</h2>${(sec.body ?? []).map((t) => `<p>${esc(t)}</p>`).join('')}${sec.list ? `<ul>${sec.list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${(sec.after ?? []).map((t) => `<p>${esc(t)}</p>`).join('')}${sec.image ? `<img src="${attrUrl(sec.image.src)}" alt="${esc(sec.image.alt)}" width="${sec.image.width}" height="${sec.image.height}" loading="lazy" decoding="async">` : ''}</section>`).join('\n');
  const extra = (pg.extraImages ?? []).map((im) => `<img src="${attrUrl(im.src)}" alt="${esc(im.alt)}" width="${im.width}" height="${im.height}" loading="lazy" decoding="async">`).join('');
  const links = pg.links.length ? `<section><h2>Links</h2><ul>${pg.links.map((l) => `<li><a href="${esc(l.url)}" rel="noopener">${esc(l.label)}</a></li>`).join('')}</ul></section>` : '';
  return `<div class="seo-static">${nav}
<main id="main-content">
<p><a href="/work">← All projects</a></p>
<article>
<h1>${esc(p.title)}</h1>
<p><strong>${esc(p.category)}</strong> · ${esc(p.year)} · ${esc(p.status)}${p.team ? ` · With ${esc(p.team.join(' and '))}` : ''}</p>
<p>${esc(pg.intro)}</p>
${shots}
${sections}
${extra}
<section><h2>Built with</h2><p>${esc(pg.stack.join(', '))}</p></section>
${links}
${pg.note ? `<p>${esc(pg.note)}</p>` : ''}
</article>
<p>Next project: <a href="/work/${esc(next.slug)}">${esc(next.title)}</a></p>
${contactHtml(d)}
</main>${footer}</div>`;
}

function person(d) {
  return {
    '@type': 'Person',
    '@id': `${d.SITE_URL}/#person`,
    name: 'Wasiq Tanveer',
    jobTitle: 'Full Stack Developer',
    description: 'Full stack developer and creative problem solver building web apps, dashboards and automation tools.',
    url: `${d.SITE_URL}/`,
    image: `${d.SITE_URL}/portrait-sprites/neutral.webp`,
    email: `mailto:${d.CONTACT_EMAIL}`,
    sameAs: d.SOCIAL_LINKS.map((s) => s.url),
    knowsAbout: SKILLS,
    address: { '@type': 'PostalAddress', addressCountry: 'PK' },
  };
}

const website = (d) => ({ '@type': 'WebSite', '@id': `${d.SITE_URL}/#website`, url: `${d.SITE_URL}/`, name: 'Wasiq Tanveer', inLanguage: 'en', publisher: { '@id': `${d.SITE_URL}/#person` } });

const creativeWork = (item, d) => ({
  '@type': 'CreativeWork',
  name: item.title,
  description: item.description,
  url: item.slug ? `${d.SITE_URL}/work/${item.slug}` : projectUrl(item, d),
  ...(item.url && item.slug ? { sameAs: item.url } : {}),
  ...(item.team ? { contributor: item.team.map((name) => ({ '@type': 'Person', name })) } : {}),
  genre: item.category ?? item.type,
  ...(item.year ? { dateCreated: item.year } : {}),
  ...(item.tags ? { keywords: item.tags.join(', ') } : {}),
  ...(item.image ? { image: `${d.SITE_URL}${item.image}` } : {}),
  creator: { '@id': `${d.SITE_URL}/#person` },
});

function jsonLd(route, d) {
  const all = [...d.projects, ...d.experiments];
  const project = route.startsWith('/work/') && d.projectBySlug(route.slice(6));
  const graph = project ? [website(d), person(d), {
      '@type': 'WebPage', '@id': `${d.SITE_URL}${route}#page`, url: `${d.SITE_URL}${route}`, name: d.routeMeta[route].title,
      description: d.routeMeta[route].description, isPartOf: { '@id': `${d.SITE_URL}/#website` }, mainEntity: creativeWork(project, d),
    }, {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${d.SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Projects', item: `${d.SITE_URL}/work` },
        { '@type': 'ListItem', position: 3, name: project.title, item: `${d.SITE_URL}${route}` },
      ],
    }]
    : route === '/paper' ? [website(d), person(d)] : route === '/'
    ? [website(d), person(d), {
        '@type': 'ProfilePage', '@id': `${d.SITE_URL}/#profile`, url: `${d.SITE_URL}/`, name: d.routeMeta['/'].title,
        description: d.routeMeta['/'].description, isPartOf: { '@id': `${d.SITE_URL}/#website` }, mainEntity: { '@id': `${d.SITE_URL}/#person` },
        dateModified: new Date().toISOString().slice(0, 10),
      }]
    : [website(d), person(d), {
        '@type': 'CollectionPage', '@id': `${d.SITE_URL}/work#page`, url: `${d.SITE_URL}/work`, name: d.routeMeta['/work'].title,
        description: d.routeMeta['/work'].description, isPartOf: { '@id': `${d.SITE_URL}/#website` }, about: { '@id': `${d.SITE_URL}/#person` },
        mainEntity: { '@type': 'ItemList', numberOfItems: all.length, itemListElement: all.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item: creativeWork(item, d) })) },
      }, {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${d.SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: `${d.SITE_URL}/work` },
        ],
      }];
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/</g, '\\u003c');
}

function swap(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error(`[static-pages] could not find ${label} in index.html`);
  return html.replace(pattern, replacement);
}

export function renderRoute(html, route, d) {
  const { title, description } = d.routeMeta[route];
  const url = route === '/' ? `${d.SITE_URL}/` : `${d.SITE_URL}${route}`;
  html = swap(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`, '<title>');
  html = swap(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(description)}" />`, 'meta description');
  html = swap(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`, 'canonical');
  html = swap(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`, 'og:url');
  html = swap(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(title)}" />`, 'og:title');
  html = swap(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(description)}" />`, 'og:description');
  html = swap(html, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${esc(title)}" />`, 'twitter:title');
  html = swap(html, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${esc(description)}" />`, 'twitter:description');
  html = swap(html, /<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">\n${jsonLd(route, d)}\n</script>`, 'JSON-LD');
  const project = route.startsWith('/work/') && d.projectBySlug(route.slice(6));
  const body = project ? () => projectBody(project, d) : { '/': homeBody, '/work': workBody }[route];
  if (body) html = swap(html, /<div id="root"><\/div>/, `<div id="root">${body(d)}</div>`, '#root');
  return html;
}

const sitemap = (d) => {
  const today = new Date().toISOString().slice(0, 10);
  const entry = (loc, priority) => `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entry(`${d.SITE_URL}/`, '1.0')}\n${entry(`${d.SITE_URL}/work`, '0.8')}\n${d.projects.map((p) => entry(`${d.SITE_URL}/work/${p.slug}`, '0.7')).join('\n')}\n</urlset>\n`;
};

/** Vite plugin: writes dist/index.html (home) and dist/work/index.html, and a dated sitemap. */
export default function staticPages() {
  let outDir, root;
  return {
    name: 'static-pages',
    apply: 'build',
    configResolved(config) { root = config.root; outDir = path.resolve(config.root, config.build.outDir); },
    async closeBundle() {
      const d = await loadData(root);
      const shell = await fs.readFile(path.join(outDir, 'index.html'), 'utf8');
      await fs.writeFile(path.join(outDir, 'index.html'), renderRoute(shell, '/', d));
      // /paper is drawn only in the browser: its own head, an empty #root.
      for (const route of ['/work', '/paper', ...d.projects.map((p) => `/work/${p.slug}`)]) {
        await fs.mkdir(path.join(outDir, route.slice(1)), { recursive: true });
        await fs.writeFile(path.join(outDir, route.slice(1), 'index.html'), renderRoute(shell, route, d));
      }
      await fs.writeFile(path.join(outDir, 'sitemap.xml'), sitemap(d));
    },
  };
}
