import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { getDbClient } from "../../lib/db-client.js";
import { adminLoginSchema, adminWishUpdateSchema } from "./admin.schema.js";
import {
  createAdminSessionToken,
  getServerEnv,
  requireAdmin,
  verifyAdminPassword,
} from "../../middleware/admin-auth.js";

const adminRoutes = new Hono();
const loginAttempts = new Map();
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

function getClientKey(context) {
  return context.req.header("cf-connecting-ip") ||
    context.req.header("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
}

function hasTooManyAttempts(key) {
  const now = Date.now();
  const current = loginAttempts.get(key);
  if (!current || now - current.startedAt > LOGIN_WINDOW_MS) {
    loginAttempts.set(key, { count: 0, startedAt: now });
    return false;
  }
  return current.count >= MAX_LOGIN_ATTEMPTS;
}

function recordFailedAttempt(key) {
  const now = Date.now();
  const current = loginAttempts.get(key);
  if (!current || now - current.startedAt > LOGIN_WINDOW_MS) {
    loginAttempts.set(key, { count: 1, startedAt: now });
    return;
  }
  current.count += 1;
}

adminRoutes.use("*", async (context, next) => {
  const pathname = new URL(context.req.url).pathname;
  if (context.req.method === "POST" && pathname.endsWith("/login")) return next();
  return requireAdmin(context, next);
});

adminRoutes.post("/login", zValidator("json", adminLoginSchema), async (context) => {
  const password = getServerEnv(context, "ADMIN_PASSWORD");
  const secret = getServerEnv(context, "ADMIN_SESSION_SECRET");
  if (!password || !secret || secret.length < 32) {
    return context.json({
      success: false,
      error: "Admin authentication is not configured on the server",
    }, 503);
  }

  const key = getClientKey(context);
  if (hasTooManyAttempts(key)) {
    return context.json({
      success: false,
      error: "Too many login attempts. Try again in 15 minutes.",
    }, 429);
  }

  const { password: submittedPassword } = context.req.valid("json");
  if (!(await verifyAdminPassword(submittedPassword, password))) {
    recordFailedAttempt(key);
    return context.json({ success: false, error: "Incorrect password" }, 401);
  }

  loginAttempts.delete(key);
  const session = await createAdminSessionToken(secret);
  return context.json({ success: true, ...session });
});

adminRoutes.get("/session", (context) =>
  context.json({ success: true, authenticated: true }),
);

adminRoutes.get("/wishes/:uid", async (context) => {
  const uid = context.req.param("uid");
  const filter = context.req.query("filter") || "all";
  if (!/^[a-z0-9-]{1,100}$/.test(uid)) {
    return context.json({ success: false, error: "Invalid invitation ID" }, 400);
  }
  if (!["all", "read", "unread"].includes(filter)) {
    return context.json({ success: false, error: "Invalid filter" }, 400);
  }

  const readFilter = filter === "read" ? true : filter === "unread" ? false : null;
  const pool = await getDbClient(context);
  const result = await pool.query(
    `SELECT id, name, message, attendance, is_read, is_visible,
            created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Karachi' AS created_at
       FROM wishes
       WHERE invitation_uid = $1
         AND ($2::boolean IS NULL OR is_read = $2)
       ORDER BY created_at DESC
       LIMIT 200`,
    [uid, readFilter],
  );
  return context.json({ success: true, data: result.rows });
});

adminRoutes.patch(
  "/wishes/:uid/:id",
  zValidator("json", adminWishUpdateSchema),
  async (context) => {
    const uid = context.req.param("uid");
    const id = Number(context.req.param("id"));
    if (!/^[a-z0-9-]{1,100}$/.test(uid) || !Number.isSafeInteger(id) || id < 1) {
      return context.json({ success: false, error: "Invalid wish reference" }, 400);
    }

    const update = context.req.valid("json");
    const pool = await getDbClient(context);
    const result = await pool.query(
      `UPDATE wishes
          SET is_read = COALESCE($3, is_read),
              is_visible = COALESCE($4, is_visible)
        WHERE id = $1 AND invitation_uid = $2
        RETURNING id, name, message, attendance, is_read, is_visible,
                  created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Karachi' AS created_at`,
      [id, uid, update.is_read ?? null, update.is_visible ?? null],
    );
    if (result.rows.length === 0) {
      return context.json({ success: false, error: "Wish not found" }, 404);
    }
    return context.json({ success: true, data: result.rows[0] });
  },
);

export default adminRoutes;
