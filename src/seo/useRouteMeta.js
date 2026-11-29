import { useLayoutEffect } from 'react';
import { metaFor, canonicalFor } from './routeMeta';

const setAttr = (selector, attr, value) => {
  const node = document.head.querySelector(selector);
  if (node) node.setAttribute(attr, value);
};

// Keeps title, description, canonical and the social tags in step with the
// route. The static HTML for each route already carries the right values; this
// covers client-side navigation (and any route served from the shared shell).
export default function useRouteMeta(pathname) {
  useLayoutEffect(() => {
    const { title, description } = metaFor(pathname);
    const url = canonicalFor(pathname);
    document.title = title;
    setAttr('link[rel="canonical"]', 'href', url);
    setAttr('meta[name="description"]', 'content', description);
    setAttr('meta[property="og:url"]', 'content', url);
    setAttr('meta[property="og:title"]', 'content', title);
    setAttr('meta[property="og:description"]', 'content', description);
    setAttr('meta[name="twitter:title"]', 'content', title);
    setAttr('meta[name="twitter:description"]', 'content', description);
  }, [pathname]);
}
