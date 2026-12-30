import { serve } from "@hono/node-server";
import app from "./index.js";

const port = Number(process.env.PORT || 3000);

console.log(`🚀 Server is listening on port ${port}`);

serve({
  fetch: app.fetch,
  port,
  hostname: "0.0.0.0",
});
