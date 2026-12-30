/**
 * Database connection helper
 * Supports Cloudflare Workers and Node.js/Bun hosting.
 */
const poolCache = new Map();

function resolveConnectionString(c) {
  const binding = c.env?.DB;

  if (typeof binding === "string") return binding;
  if (typeof binding?.connectionString === "string") {
    return binding.connectionString;
  }

  if (typeof c.env?.DATABASE_URL === "string") {
    return c.env.DATABASE_URL;
  }

  // Node.js/Bun hosts such as Render provide secrets through process.env.
  if (
    typeof process !== "undefined" &&
    typeof process.env?.DATABASE_URL === "string"
  ) {
    return process.env.DATABASE_URL;
  }

  return null;
}

export async function getDbClient(c) {
  const connectionString = resolveConnectionString(c);

  if (!connectionString) {
    throw new Error(
      "No database connection available. Configure a Hyperdrive binding (env.DB) or DATABASE_URL.",
    );
  }

  const cached = poolCache.get(connectionString);
  if (cached) return cached;

  const pg = await import("pg");
  const { Pool } = pg.default || pg;
  const pool = new Pool({ connectionString });
  poolCache.set(connectionString, pool);
  return pool;
}
