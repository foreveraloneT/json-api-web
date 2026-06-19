export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface User { id: number; name: string; email: string; username: string; }
export interface Post { id: number; userId: number; title: string; body: string; }
export interface Todo { id: number; userId: number; title: string; completed: boolean; }

export interface DbShape { users: User[]; posts: Post[]; todos: Todo[]; }

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: unknown;
}
