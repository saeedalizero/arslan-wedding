/**
 * OG Image Generation Route
 *
 * Generates dynamic Open Graph preview images for each invitation.
 * Uses workers-og (Satori + resvg-wasm) to render HTML to PNG on the edge.
 *
 * Endpoint: GET /og/:uid (or /og/:uid.png)
 */

import { Hono } from "hono";
import { ImageResponse, loadGoogleFont } from "workers-og";
import { uidParamSchema } from "./invitation.schema.js";
import { getDbClient } from "../../lib/db-client.js";
import { NotFoundError } from "../../lib/errors.js";

const ogRoutes = new Hono();

// Cache fonts in module scope so they persist across requests within the same isolate
let fontCache = null;

async function getFonts() {
  if (fontCache) return fontCache;


  const [serif, sans] = await Promise.all([
    loadGoogleFont({ family: "Playfair Display", weight: 700 }).catch(
      () => null,
    ),
    loadGoogleFont({ family: "Outfit", weight: 400 }).catch(() => null),
  ]);

  const fonts = [];
  if (serif) {
    fonts.push({ name: "Playfair Display", data: serif, weight: 700 });
  }
  if (sans) {
    fonts.push({ name: "Outfit", data: sans, weight: 400 });
  }

  // Only cache if we got at least one font
  if (fonts.length > 0) fontCache = fonts;
  return fonts;
}

/**
 * Format a date string nicely for the OG card.
 * Falls back to raw string if parsing fails.
 */
function formatDate(dateStr) {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

/**
 * Build the HTML template for the OG image.
 * Satori supports a subset of CSS (flexbox, basic typography, borders, backgrounds).
 */
function buildOgHtml({ groomName, brideName, date, location }) {
  const formattedDate = formatDate(date);

  return `
    <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;width:1200px;height:630px;background-color:#fdfbf7;padding:60px;position:relative;box-sizing:border-box;">
      <!-- Outer decorative border -->
      <div style="display:flex;position:absolute;top:20px;left:20px;right:20px;bottom:20px;border:1px solid #e7e5e4;border-radius:12px;box-sizing:border-box;pointer-events:none;"></div>
      <!-- Inner decorative border -->
      <div style="display:flex;position:absolute;top:28px;left:28px;right:28px;bottom:28px;border:1px solid rgba(225, 29, 72, 0.08);border-radius:8px;box-sizing:border-box;pointer-events:none;"></div>

      <!-- Badge -->
      <div style="display:flex;align-items:center;justify-content:center;background-color:rgba(225, 29, 72, 0.05);border:1px solid rgba(225, 29, 72, 0.1);border-radius:9999px;padding:8px 24px;margin-bottom:24px;">
        <span style="font-family:'Outfit',sans-serif;font-size:15px;font-weight:600;color:#e11d48;text-transform:uppercase;letter-spacing:0.15em;">Walimatul Ursy</span>
      </div>

      <!-- Names Container -->
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin-bottom:20px;">
        <div style="display:flex;align-items:center;justify-content:center;gap:16px;">
          <span style="font-family:'Playfair Display',serif;font-size:68px;font-weight:700;color:#1c1917;text-align:center;">${groomName}</span>
          <span style="font-family:'Playfair Display',serif;font-size:40px;font-weight:400;color:#e11d48;margin:0 12px;opacity:0.8;">&</span>
          <span style="font-family:'Playfair Display',serif;font-size:68px;font-weight:700;color:#1c1917;text-align:center;">${brideName}</span>
        </div>
      </div>

      <!-- Divider -->
      <div style="display:flex;width:120px;height:1px;background-color:rgba(225, 29, 72, 0.15);margin:16px 0;"></div>

      <!-- Details Container -->
      <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;">
        ${formattedDate ? `<span style="font-family:'Outfit',sans-serif;font-size:22px;font-weight:500;color:#44403c;margin-bottom:8px;">${formattedDate}</span>` : ""}
        ${location ? `<span style="font-family:'Outfit',sans-serif;font-size:16px;color:#78716c;text-transform:uppercase;letter-spacing:0.1em;font-weight:400;">${location}</span>` : ""}
      </div>

      <!-- Footer brand -->
      <div style="display:flex;align-items:center;position:absolute;bottom:48px;">
        <span style="font-family:'Outfit',sans-serif;font-size:14px;font-weight:600;color:#78716c;letter-spacing:0.1em;text-transform:uppercase;opacity:0.8;">sakeenah.site</span>
      </div>
    </div>
  `;
}

/**
 * GET /og/:uid
 * Generate a dynamic OG image for an invitation.
 * Supports /og/:uid.png by stripping the suffix.
 */
ogRoutes.get(
  "/:uid",
  async (c) => {
    let uid = c.req.param("uid");
    if (uid.endsWith(".png")) {
      uid = uid.slice(0, -4);
    }

    // Validate the UID
    const validation = uidParamSchema.safeParse({ uid });
    if (!validation.success) {
      return c.json({ success: false, error: "Invalid UID" }, 400);
    }

    const pool = await getDbClient(c);

    const result = await pool.query(
      "SELECT groom_name, bride_name, wedding_date, location, updated_at FROM invitations WHERE uid = $1",
      [uid],
    );

    if (result.rows.length === 0) {
      throw new NotFoundError("Invitation not found");
    }

    const inv = result.rows[0];
    const fonts = await getFonts();

    const html = buildOgHtml({
      groomName: inv.groom_name || "Groom",
      brideName: inv.bride_name || "Bride",
      date: inv.wedding_date,
      location: inv.location,
    });

    const res = new ImageResponse(html, {
      width: 1200,
      height: 630,
      fonts,
      emoji: "fluent",
    });

    // Cache for 1 hour — refreshes when invitation data changes
    res.headers.set(
      "Cache-Control",
      "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    );
    return res;
  },
);

export default ogRoutes;
