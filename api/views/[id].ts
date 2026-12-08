import type { VercelRequest, VercelResponse } from "@vercel/node";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);
const allowedProjectIds = new Set(
  Array.from({ length: 10 }, (_, index) => String(index + 1).padStart(2, "0"))
);

// Best-effort per-instance limit. Vercel Firewall is still needed for a
// globally consistent limit across serverless instances.
const requestWindows = new Map<string, { startedAt: number; count: number }>();
const WINDOW_MS = 60_000;
const MAX_WRITES_PER_WINDOW = 30;
const MAX_READS_PER_WINDOW = 120;

function exceedsRateLimit(key: string, limit: number) {
  const now = Date.now();

  if (requestWindows.size > 1_000) {
    for (const [entryKey, entry] of requestWindows) {
      if (now - entry.startedAt >= WINDOW_MS) requestWindows.delete(entryKey);
    }
    if (requestWindows.size > 5_000) {
      const oldestKey = requestWindows.keys().next().value;
      if (oldestKey) requestWindows.delete(oldestKey);
    }
  }

  const current = requestWindows.get(key);

  if (!current || now - current.startedAt >= WINDOW_MS) {
    requestWindows.set(key, { startedAt: now, count: 1 });
    return false;
  }

  if (current.count >= limit) return true;
  current.count += 1;
  return false;
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", ["GET", "POST"]);
    return res.status(405).json({ error: "Méthode non autorisée." });
  }

  const { id } = req.query;

  if (typeof id !== "string" || !allowedProjectIds.has(id)) {
    return res.status(404).json({ error: "Projet introuvable." });
  }

  const forwardedFor = req.headers["x-forwarded-for"];
  const clientIp = Array.isArray(forwardedFor)
    ? forwardedFor[0]?.split(",")[0]?.trim()
    : forwardedFor?.split(",")[0]?.trim();
  const rateLimitKey = `${clientIp || req.socket.remoteAddress || "unknown"}:${req.method}`;
  const limit = req.method === "POST" ? MAX_WRITES_PER_WINDOW : MAX_READS_PER_WINDOW;

  if (exceedsRateLimit(rateLimitKey, limit)) {
    res.setHeader("Retry-After", "60");
    return res.status(429).json({ error: "Trop de requêtes. Réessayez dans une minute." });
  }

  try {
    if (req.method === "GET") {
      const rows = await sql`
        SELECT count FROM project_views WHERE project_id = ${id}
      `;
      const count = rows[0]?.count ?? 0;
      return res.status(200).json({ project_id: id, count });
    }

    if (req.method === "POST") {
      const rows = await sql`
        INSERT INTO project_views (project_id, count)
        VALUES (${id}, 1)
        ON CONFLICT (project_id)
        DO UPDATE SET count = project_views.count + 1
        RETURNING count
      `;
      const count = rows[0]?.count ?? 1;
      return res.status(200).json({ project_id: id, count });
    }

  } catch (error) {
    console.error("Erreur /api/views:", error);
    return res.status(500).json({ error: "Erreur serveur." });
  }
}
