export interface LessonRef { slug: string; title: string; }
export interface ModuleRef { id: string; title: string; lessons: LessonRef[]; }

export const MODULES: ModuleRef[] = [
  {
    id: 'json-fundamentals',
    title: 'JSON Fundamentals',
    lessons: [
      { slug: 'json-fundamentals/what-is-json', title: 'What is JSON?' },
      { slug: 'json-fundamentals/data-types', title: 'JSON Data Types' },
      { slug: 'json-fundamentals/nesting', title: 'Nesting & Reading Structure' },
    ],
  },
  {
    id: 'apis-and-rest',
    title: 'What is an API / REST',
    lessons: [
      { slug: 'apis-and-rest/client-and-server', title: 'Client & Server' },
      { slug: 'apis-and-rest/resources-and-endpoints', title: 'Resources & Endpoints' },
      { slug: 'apis-and-rest/rest-principles', title: 'REST Principles' },
    ],
  },
  {
    id: 'http-methods',
    title: 'HTTP Methods & Status Codes',
    lessons: [
      { slug: 'http-methods/get-requests', title: 'GET & Reading Data' },
      { slug: 'http-methods/crud', title: 'POST, PUT & DELETE (CRUD)' },
      { slug: 'http-methods/status-codes', title: 'Status Codes' },
    ],
  },
  {
    id: 'requests-in-depth',
    title: 'Requests in Depth',
    lessons: [
      { slug: 'requests-in-depth/urls-and-query', title: 'URLs & Query Params' },
      { slug: 'requests-in-depth/headers', title: 'Headers' },
      { slug: 'requests-in-depth/request-bodies', title: 'Request Bodies' },
    ],
  },
];

export const ALL_LESSON_SLUGS: string[] =
  MODULES.flatMap(m => m.lessons.map(l => l.slug));

export function nextSlug(slug: string): string | null {
  const i = ALL_LESSON_SLUGS.indexOf(slug);
  if (i === -1 || i === ALL_LESSON_SLUGS.length - 1) return null;
  return ALL_LESSON_SLUGS[i + 1];
}
