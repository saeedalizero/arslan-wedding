/**
 * Sakeenah API Server
 * Hono-based REST API for wedding invitations
 */
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { zValidator } from "@hono/zod-validator";
import { invitationRoutes, wishesRoutes } from "./features/index.js";
import adminRoutes from "./features/admin/routes.js";
import ogRoutes from "./features/invitation/og.js";
import { uidParamSchema } from "./features/invitation/invitation.schema.js";
import { getDbClient } from "./lib/db-client.js";
import { botOgMiddleware } from "./middleware/bot-og.js";
import { AppError } from "./lib/errors.js";

const app = new Hono();
const api = new Hono();

app.get("/health", (c) =>
  c.json({ success: true, service: "arslan-wedding-api" }),
);

app.use("*", logger());
app.use(
  "*",
  cors({
    origin: ["*"],
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use("*", botOgMiddleware());

app.onError((err, c) => {
  console.error(\`[Error] \${err.name}: \${err.message}\`);
  if (err instanceof AppError) {
    return c.json(
      { success: false, error: err.message, code: err.code },
      err.status,
    );
  }
  if (err.name === "ZodError") {
    return c.json(
      { success: false, error: "Validation failed", details: err.errors },
      400,
    );
  }
  return c.json(
    { success: false, error: "Internal server error" },
    500,
  );
});

api.route("/invitation", invitationRoutes);
api.route("/:uid/wishes", wishesRoutes);
api.route("/admin", adminRoutes);

api.get("/:uid/stats", zValidator("param", uidParamSchema), async (c) => {
  const { uid } = c.req.valid("param");
  try {
    const pool = await getDbClient(c);
    const result = await pool.query(
      \`SELECT
          COUNT(*) FILTER (WHERE attendance = 'ATTENDING') as attending,
          COUNT(*) FILTER (WHERE attendance = 'NOT_ATTENDING') as not_attending,
          COUNT(*) FILTER (WHERE attendance = 'MAYBE') as maybe,
          COUNT(*) as total
       FROM wishes
       WHERE invitation_uid = $1\`,
      [uid],
    );
    return c.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error("Error fetching stats:", error);
    throw new Error("Internal server error");
  }
});

app.route("/og", ogRoutes);
app.route("/api", api);

export default app;
