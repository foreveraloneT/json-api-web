import type { DbShape } from './types';
import { seed } from './data';

function clone(db: DbShape): DbShape {
  return JSON.parse(JSON.stringify(db));
}

let db: DbShape = clone(seed);

/** Returns the live, mutable db. Mutations are intentional and persist until resetDb(). */
export function getDb(): DbShape {
  return db;
}

export function resetDb(): void {
  db = clone(seed);
}
