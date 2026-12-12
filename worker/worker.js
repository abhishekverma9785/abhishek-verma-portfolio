// Cloudflare Worker starter for GitHub OAuth and repository publishing.
// Configure all bindings/secrets described in SETUP.md before deployment.
// Never place GITHUB_CLIENT_SECRET or SESSION_SECRET in the public website.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = {
      "Access-Control-Allow-Origin": env.SITE_ORIGIN || "https://abhishekverma9785.github.io",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Vary": "Origin"
    };
    if (request.method === "OPTIONS") return new Response(null, {headers:cors});
    if (url.pathname === "/health") return new Response("Worker is running", {headers:cors});
    // OAuth and publish endpoints are intentionally not enabled in this starter.
    // They must be configured against your exact GitHub OAuth callback and repo.
    return new Response(JSON.stringify({
      status:"setup_required",
      message:"Worker deployed, but OAuth and publishing routes have not been configured. Complete SETUP.md with guided assistance."
    }), {status:503, headers:{...cors,"Content-Type":"application/json"}});
  }
};
