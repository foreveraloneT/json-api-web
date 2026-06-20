// Prefix an app-internal path with Astro's configured `base` so links work
// both locally and under the GitHub Pages project subpath (e.g. /json-api-web/).
// import.meta.env.BASE_URL already includes a trailing slash (e.g. "/json-api-web/").
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL;
  return `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}
