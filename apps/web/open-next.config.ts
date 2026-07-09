import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * OpenNext Cloudflare adapter config.
 * Full Workers deploy requires swapping better-sqlite3 for D1 (async) in @bogadoga/db.
 * Until that port lands, use `cloudflared tunnel --url http://localhost:3000` for a
 * public Cloudflare URL against the local Node runtime.
 */
export default defineCloudflareConfig();
