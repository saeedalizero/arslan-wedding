/**
 * Wishes Feature - API Routes
 * Handles guest wishes and RSVP functionality.
 */
import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { createWishSchema, wishesQuerySchema } from "./wishes.schema.js";
import { getDbClient } from "../../lib/db-client.js";
import { NotFoundError, ConflictError } from "../../lib/errors.js";

const wishesRoutes = new Hono();

wishesRoutes.get("/", zValidator("query", wishesQuerySchema), async (c) => {
  const uid = c.req.param("uid");
  const { limit, offset } = c.req.valid("query");
  const pool = await getDbClient(c);
  const invitation = await pool.query(
    "SELECT uid FROM invitations WHERE uid = $1",
    [uid],
  );
  if (invitation.rows.length === 0) throw new NotFoundError("Invitation not found");

  const result = await pool.query(
    \`SELECT id, name, message, attendance,
              created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Karachi' as created_at
       FROM wishes
       WHERE invitation_uid = $1 AND is_visible = TRUE
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3\`,
    [uid, limit, offset],
  );
  const countResult = await pool.query(
    "SELECT COUNT(*) FROM wishes WHERE invitation_uid = $1 AND is_visible = TRUE",
    [uid],
  );
  return c.json({
    success: true,
    data: result.rows,
    pagination: {
      total: Number.parseInt(countResult.rows[0].count, 10),
      limit,
      offset,
    },
  });
});

wishesRoutes.post("/", zValidator("json", createWishSchema), async (c) => {
  const uid = c.req.param("uid");
  const { name, message, attendance } = c.req.valid("json");
  const pool = await getDbClient(c);
  const invitation = await pool.query(
    "SELECT uid FROM invitations WHERE uid = $1",
    [uid],
  );
  if (invitation.rows.length === 0) throw new NotFoundError("Invitation not found");

  const existingWish = await pool.query(
    "SELECT id FROM wishes WHERE invitation_uid = $1 AND name = $2",
    [uid, name],
  );
  if (existingWish.rows.length > 0) {
    throw new ConflictError(
      "You have already submitted a wish. Each guest can only send one wish.",
      "DUPLICATE_WISH",
    );
  }

  try {
    const result = await pool.query(
      \`INSERT INTO wishes
         (invitation_uid, name, message, attendance, created_at, is_read, is_visible)
       VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP AT TIME ZONE 'UTC', FALSE, FALSE)
       RETURNING id, name, message, attendance, is_read, is_visible,
                 created_at AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Karachi' as created_at\`,
      [uid, name, message, attendance],
    );
    return c.json({ success: true, data: result.rows[0] }, 201);
  } catch (error) {
    if (error.code === "23505") {
      throw new ConflictError(
        "You have already submitted a wish. Each guest can only send one wish.",
        "DUPLICATE_WISH",
      );
    }
    throw error;
  }
});

wishesRoutes.delete("/:id", async (c) => {
  const uid = c.req.param("uid");
  const id = c.req.param("id");
  const pool = await getDbClient(c);
  const result = await pool.query(
    "DELETE FROM wishes WHERE id = $1 AND invitation_uid = $2 RETURNING id",
    [id, uid],
  );
  if (result.rows.length === 0) throw new NotFoundError("Wish not found");
  return c.json({ success: true, message: "Wish deleted" });
});

wishesRoutes.get("/check/:name", async (c) => {
  const uid = c.req.param("uid");
  const name = c.req.param("name");
  if (!name || name.trim().length === 0) {
    return c.json({ success: false, error: "Name is required" }, 400);
  }
  const pool = await getDbClient(c);
  const existingWish = await pool.query(
    "SELECT id FROM wishes WHERE invitation_uid = $1 AND name = $2",
    [uid, name.trim()],
  );
  return c.json({ success: true, hasSubmitted: existingWish.rows.length > 0 });
});

wishesRoutes.get("/stats", async (c) => {
  const uid = c.req.param("uid");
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
});

export default wishesRoutes;
