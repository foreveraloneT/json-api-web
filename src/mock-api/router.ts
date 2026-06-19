export interface ParsedPath {
  pathname: string;
  segments: string[];
  query: Record<string, string>;
}

export function parsePath(url: string): ParsedPath {
  // Accept full URLs or bare paths by resolving against a dummy base.
  const u = new URL(url, 'http://mock.local');
  const pathname = u.pathname.replace(/\/+$/, '') || '/';
  const segments = pathname.split('/').filter(Boolean);
  const query: Record<string, string> = {};
  u.searchParams.forEach((v, k) => { query[k] = v; });
  return { pathname: pathname === '' ? '/' : pathname, segments, query };
}
