// This file is for server-side use only.
import { neon } from '@neondatabase/serverless';

// Vercel enables connection caching by default.
// The `fetch` option is used to override the default cache behavior.
// We are disabling caching here to ensure we always get the latest data.
// In a production app you might want to configure this more granularly.
const sql = neon(process.env.DATABASE_URL!, {
    fetchOptions: {
        cache: "no-store",
    },
});

export default sql;
