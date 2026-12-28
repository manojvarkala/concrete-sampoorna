// Server-side only (Vercel api/* functions). Never import from frontend code.
import { neon } from '@neondatabase/serverless';

export interface Sql {
  (strings: TemplateStringsArray, ...values: unknown[]): Promise<any[]>;
  /** Parameterised query with $1, $2, ... placeholders (Neon client.query). */
  query(text: string, params?: unknown[]): Promise<any[]>;
}

let client: ReturnType<typeof neon> | null = null;

// Lazy init: importing this module must not throw when DATABASE_URL is unset
// (frontend falls back to the built-in catalogue on API 500s).
function getClient(): ReturnType<typeof neon> {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set');
  }
  client ??= neon(process.env.DATABASE_URL, {
    fetchOptions: { cache: 'no-store' },
  });
  return client;
}

const sql = Object.assign(
  (...args: Parameters<Sql>) =>
    (getClient() as (...a: unknown[]) => Promise<any[]>)(...args),
  {
    query: (text: string, params: unknown[] = []): Promise<any[]> =>
      getClient().query(text, params as any[]) as Promise<any[]>,
  },
) as Sql;

export default sql;
