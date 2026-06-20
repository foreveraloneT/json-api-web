import type { ApiResponse, HttpMethod } from './types';
import { handle } from './handlers';

export type { ApiResponse, HttpMethod } from './types';
export { resetDb } from './store';

export interface RequestOptions { delayMs?: number; }

export async function request(
  method: HttpMethod,
  url: string,
  body?: unknown,
  opts: RequestOptions = {}
): Promise<ApiResponse> {
  const delayMs = opts.delayMs ?? 300;
  if (delayMs > 0) await new Promise(r => setTimeout(r, delayMs));
  return handle(method, url, body);
}
