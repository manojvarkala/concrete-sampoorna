// Server-side only (Vercel api/* functions). Never import from frontend code.
import { neon } from '@neondatabase/serverless';

type Sql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<any[]>;
let client: ReturnType<typeof neon> | null = null;

// Lazy init: importing this module must not throw when DATABASE_URL is unset
// (frontend falls back to the built-in catalogue on API 500s).
const sql = ((...args: Parameters<Sql>) => {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set');
  }
  client ??= neon(process.env.DATABASE_URL, {
    fetchOptions: { cache: 'no-store' },
  });
  return (client as (...a: unknown[]) => unknown)(...args);
}) as Sql;

export default sql;
