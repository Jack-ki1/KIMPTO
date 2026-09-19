// workers/proxy.js — optional Cloudflare Worker for non-CORS endpoints (OpenAI, custom).
// Deploy with `wrangler deploy` — KEEP AS OPT-IN ONLY. GH Pages app works without it.
// Usage: set Settings → Model → Local/Custom → Endpoint = https://your-worker.workers.dev/v1/chat/completions
// The worker forwards to your real API (e.g., https://api.openai.com/v1/chat/completions) and adds CORS headers.

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders(request) });
    }
    if (request.method !== "POST") return new Response("Use POST", { status: 405, headers: corsHeaders(request) });

    // Change this to your upstream:
    const UPSTREAM = env.UPSTREAM_URL || "https://api.openai.com/v1/chat/completions";
    const AUTH_HEADER = request.headers.get("authorization") || "";

    const body = await request.text();
    const upstreamRes = await fetch(UPSTREAM, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "authorization": AUTH_HEADER,
      },
      body,
    });

    const data = await upstreamRes.text();
    return new Response(data, {
      status: upstreamRes.status,
      headers: {
        ...corsHeaders(request),
        "content-type": upstreamRes.headers.get("content-type") || "application/json",
      },
    });
  },
};

function corsHeaders(req) {
  const origin = req.headers.get("origin") || "*";
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "POST, OPTIONS",
    "access-control-allow-headers": "content-type, authorization, x-api-key, anthropic-version, anthropic-dangerous-direct-browser-access, x-goog-api-key",
    "access-control-max-age": "86400",
  };
}
