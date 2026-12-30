/**
 * Unit tests for OG Image and Bot Middleware routes
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { Hono } from "hono";
import ogRoutes from "./og.js";
import { botOgMiddleware } from "../../middleware/bot-og.js";
import { createMockPool, createMockInvitation } from "../../lib/test-helpers.js";
import { AppError } from "../../lib/errors.js";

// Mock the db-client module
vi.mock("../../lib/db-client.js", () => ({
  getDbClient: vi.fn(),
}));

// Mock workers-og to avoid making real network requests to Google Fonts
vi.mock("workers-og", () => {
  class MockImageResponse extends Response {
    constructor(element, options) {
      super("mock-png-bytes", {
        headers: { "content-type": "image/png" },
      });
      this.element = element;
      this.options = options;
    }
  }
  return {
    ImageResponse: MockImageResponse,
    loadGoogleFont: vi.fn(async () => new ArrayBuffer(8)),
  };
});

import { getDbClient } from "../../lib/db-client.js";

describe("OG Features", () => {
  let app;
  let mockPool;

  beforeEach(() => {
    vi.clearAllMocks();

    app = new Hono();
    // Add error handler identical to src/server/index.js
    app.onError((err, c) => {
      if (err instanceof AppError) {
        return c.json(
          { success: false, error: err.message, code: err.code },
          err.status,
        );
      }
      console.error("Test error:", err);
      return c.json({ success: false, error: "Internal server error" }, 500);
    });

    app.use("*", botOgMiddleware());
    app.route("/og", ogRoutes);
    app.get("/:uid", (c) => c.text("SPA Response"));
  });

  describe("GET /og/:uid", () => {
    it("should generate image response with invitation details", async () => {
      const mockInvitation = createMockInvitation({
        groom_name: "John",
        bride_name: "Jane",
        wedding_date: "2026-08-15",
        location: "Central Park",
      });

      mockPool = createMockPool({
        "SELECT groom_name, bride_name, wedding_date": { rows: [mockInvitation] },
      });
      getDbClient.mockResolvedValue(mockPool);

      const res = await app.request("/og/test-wedding-2025");
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toBe("image/png");

      const body = await res.text();
      expect(body).toBe("mock-png-bytes");
    });

    it("should handle .png suffix correctly", async () => {
      const mockInvitation = createMockInvitation({
        groom_name: "John",
        bride_name: "Jane",
      });

      mockPool = createMockPool({
        "SELECT groom_name, bride_name, wedding_date": { rows: [mockInvitation] },
      });
      getDbClient.mockResolvedValue(mockPool);

      const res = await app.request("/og/test-wedding-2025.png");
      expect(res.status).toBe(200);
      expect(res.headers.get("content-type")).toBe("image/png");
    });

    it("should return 400 for invalid UID format", async () => {
      const res = await app.request("/og/invalid_uid!");
      expect(res.status).toBe(400);
    });

    it("should return 404 if invitation not found", async () => {
      mockPool = createMockPool({
        "SELECT groom_name": { rows: [] },
      });
      getDbClient.mockResolvedValue(mockPool);

      const res = await app.request("/og/test-wedding-2025");
      expect(res.status).toBe(404);
    });
  });

  describe("botOgMiddleware", () => {
    const botUserAgent = "TelegramBot (like TwitterBot)";

    it("should intercept bot request to invitation path and inject OG tags", async () => {
      const mockInvitation = createMockInvitation({
        groom_name: "Ali",
        bride_name: "Fatimah",
        wedding_date: "2026-09-20",
        location: "Masjid Raya",
        title: "Pernikahan Ali & Fatimah",
      });

      mockPool = createMockPool({
        "SELECT groom_name, bride_name, wedding_date": { rows: [mockInvitation] },
      });
      getDbClient.mockResolvedValue(mockPool);

      const res = await app.request("/test-wedding-2025", {
        headers: {
          "User-Agent": botUserAgent,
        },
      });

      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain("<title>Pernikahan Ali & Fatimah</title>");
      expect(html).toContain('property="og:image"');
      expect(html).toContain("/og/test-wedding-2025.png");
      expect(html).toContain("Masjid Raya");
    });

    it("should pass through to SPA for normal browser request", async () => {
      const browserUserAgent =
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36";

      const res = await app.request("/test-wedding-2025", {
        headers: {
          "User-Agent": browserUserAgent,
        },
      });

      expect(res.status).toBe(200);
      const body = await res.text();
      expect(body).toBe("SPA Response");
    });

    it("should pass through to SPA for static assets and routes that do not match invitation slug", async () => {
      const res1 = await app.request("/assets/logo.png", {
        headers: { "User-Agent": botUserAgent },
      });
      expect(res1.status).toBe(404); // Passed through to router (where asset/route doesn't exist in test app)

      const res2 = await app.request("/api/invitation/test-wedding-2025", {
        headers: { "User-Agent": botUserAgent },
      });
      expect(res2.status).toBe(404); // Passed through to router
    });
  });
});
