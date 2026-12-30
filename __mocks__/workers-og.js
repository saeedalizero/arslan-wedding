/**
 * Manual mock for workers-og (used by Vitest).
 * workers-og relies on WASM that only runs in Cloudflare Workers runtime.
 */

export class ImageResponse extends Response {
  constructor(element, options) {
    super("mock-png-bytes", {
      headers: { "content-type": "image/png" },
    });
    this.element = element;
    this.options = options;
  }
}

export async function loadGoogleFont() {
  return new ArrayBuffer(8);
}
