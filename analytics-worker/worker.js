// ShoutJump aggregate event counter.
// Stores ONLY day + event name + count in D1. No IP, user ID, cookie,
// referrer, user-agent, video, voice, or any personal data is stored.
const EVENTS = new Set([
  "game_start",
  "calibration_done",
  "first_jump",
  "win",
  "share_click",
  "download_click",
  // Banana Balance: separate counters; never mix these with Santa wins.
  "banana_game_start",
  "banana_calibration_done",
  "banana_touch_mode",
  "banana_first_stack",
  "banana_round_complete",
  "banana_round_end",
  "banana_recording_ready",
  "banana_share_intent",
  "banana_download_click",
]);
const ORIGINS = new Set([
  "https://shoutjump.com",
  "https://www.shoutjump.com",
  "https://santadrop.pages.dev",
]);

function cors(origin) {
  return ORIGINS.has(origin)
    ? {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        Vary: "Origin",
      }
    : {};
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "";
    if (url.pathname !== "/api/event") return new Response("Not found", { status: 404 });
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors(origin) });
    }
    if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
    // Browser beacons from the game carry an Origin; reject anything else.
    if (!ORIGINS.has(origin)) return new Response("Forbidden", { status: 403 });

    let event = "";
    try {
      const body = await request.json();
      event = String(body.event || "");
    } catch (_) {
      return new Response("Bad request", { status: 400, headers: cors(origin) });
    }
    if (!EVENTS.has(event)) return new Response("Unknown event", { status: 400, headers: cors(origin) });

    // Day bucket in Japan time (Sreejith's timezone).
    const day = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Tokyo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    await env.DB.prepare(
      `INSERT INTO event_counts (day, event, count) VALUES (?1, ?2, 1)
       ON CONFLICT(day, event) DO UPDATE SET count = count + 1`
    )
      .bind(day, event)
      .run();

    return new Response(null, { status: 204, headers: cors(origin) });
  },
};

