/**
 * Bot OG Meta Injection Middleware
 *
 * Detects social media crawlers (Telegram, WhatsApp, Facebook, Twitter, etc.)
 * and serves a minimal HTML page with dynamic OG meta tags instead of the
 * SPA shell. This ensures rich link previews without a full prerender service.
 */

import { getDbClient } from "../lib/db-client.js";

const BOT_USER_AGENTS = [
  "googlebot",
  "bingbot",
  "yandex",
  "duckduckbot",
  "baiduspider",
  "slurp",
  "applebot",
  "facebookexternalhit",
  "facebot",
  "twitterbot",
  "linkedinbot",
  "whatsapp",
  "telegrambot",
  "discordbot",
  "slackbot",
  "pinterest",
  "redditbot",
  "embedly",
  "quora link preview",
  "prerender",
];

/** Returns true when the user-agent belongs to a known bot/crawler. */
function isBot(userAgent) {
  if (!userAgent) return false;
  const ua = userAgent.toLowerCase();
  return BOT_USER_AGENTS.some((bot) => ua.includes(bot));
}

/**
 * Matches invitation paths like /:uid where uid is a slug.
 * Excludes known non-invitation paths (api, og, assets, etc.).
 */
function extractInvitationUid(pathname) {
  // Skip known prefixes
  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/og/") ||
    pathname.startsWith("/assets/") ||
    pathname === "/" ||
    pathname === "/favicon.svg" ||
    pathname === "/site.webmanifest"
  ) {
    return null;
  }

  // Match /:uid pattern (single path segment, lowercase alphanumeric + hyphens)
  const match = pathname.match(/^\/([a-z0-9-]+)\/?$/);
  return match ? match[1] : null;
}

/**
 * Format a date string nicely for the OG description.
 */
function formatDate(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return String(dateStr);
  }
}

/**
 * Build minimal HTML with OG meta tags for social media crawlers.
 */
function buildOgHtml({ uid, groomName, brideName, date, location, title, updatedAt }) {
  const origin = "https://invitation.sakeenah.site";
  const pageUrl = `${origin}/${uid}`;
  const cacheBust = updatedAt ? `?v=${Math.floor(new Date(updatedAt).getTime() / 1000)}` : "";
  const imageUrl = `${origin}/og/${uid}.png${cacheBust}`;

  const ogTitle =
    title || `${groomName || "Groom"} & ${brideName || "Bride"} — Wedding Invitation`;
  const ogDescription = [formatDate(date), location].filter(Boolean).join(" • ") ||
    "You are invited to our wedding celebration";

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>${ogTitle}</title>
  <meta name="description" content="${ogDescription}" />

  <!-- Open Graph -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${pageUrl}" />
  <meta property="og:title" content="${ogTitle}" />
  <meta property="og:description" content="${ogDescription}" />
  <meta property="og:image" content="${imageUrl}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:type" content="image/png" />

  <!-- Twitter -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:url" content="${pageUrl}" />
  <meta name="twitter:title" content="${ogTitle}" />
  <meta name="twitter:description" content="${ogDescription}" />
  <meta name="twitter:image" content="${imageUrl}" />

  <!-- Redirect real users to SPA -->
  <meta http-equiv="refresh" content="0;url=${pageUrl}" />
</head>
<body>
  <p>Redirecting to <a href="${pageUrl}">${ogTitle}</a></p>
</body>
</html>`;
}

/**
 * Hono middleware that serves OG-enriched HTML to social media bots
 * for invitation pages. Non-bot requests pass through to the SPA.
 */
export function botOgMiddleware() {
  return async (c, next) => {
    const method = c.req.method.toUpperCase();
    if (method !== "GET" && method !== "HEAD") {
      return next();
    }

    const userAgent = c.req.header("user-agent");
    if (!isBot(userAgent)) {
      return next();
    }

    const pathname = new URL(c.req.url).pathname;
    const uid = extractInvitationUid(pathname);
    if (!uid) {
      return next();
    }

    // Fetch invitation data for OG tags
    try {
      const pool = await getDbClient(c);

      const result = await pool.query(
        "SELECT groom_name, bride_name, wedding_date, location, title, updated_at FROM invitations WHERE uid = $1",
        [uid],
      );

      if (result.rows.length === 0) {
        // Invitation not found — let the SPA handle the 404
        return next();
      }

      const inv = result.rows[0];
      const html = buildOgHtml({
        uid,
        groomName: inv.groom_name,
        brideName: inv.bride_name,
        date: inv.wedding_date,
        location: inv.location,
        title: inv.title,
        updatedAt: inv.updated_at,
      });

      c.header("Content-Type", "text/html; charset=utf-8");
      c.header("X-Robots-Tag", "noindex");
      return c.body(html);
    } catch (error) {
      console.error("[botOgMiddleware] Failed to generate OG page:", error);
      // Fall through to SPA on error
      return next();
    }
  };
}
