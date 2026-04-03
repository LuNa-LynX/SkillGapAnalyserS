const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

async function req(path, options = {}) {
  try {
    const r = await fetch(`${API_URL}${path}`, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options
    });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j?.ok) {
      const msg = j?.message || `Request failed (${r.status})`;
      return { ok: false, message: msg, details: j?.details || j };
    }
    return j;
  } catch (e) {
    return { ok: false, message: "Network error. Check backend URL and CORS.", details: e.message };
  }
}

export const api = {
  health: () => req("/api/health"),
  intent: (intent) => req("/api/intent", { method: "POST", body: JSON.stringify({ intent }) }),
  focusTest: (payload) => req("/api/focus-test", { method: "POST", body: JSON.stringify(payload) }),
  overthink: (situation) => req("/api/overthink", { method: "POST", body: JSON.stringify({ situation }) }),
  procrastinationStart: (taskName, plannedDelayMin) =>
    req("/api/procrastination/start", { method: "POST", body: JSON.stringify({ taskName, plannedDelayMin }) }),
  procrastinationFinish: (taskName, startedAtIso, finishedAtIso) =>
    req("/api/procrastination/finish", { method: "POST", body: JSON.stringify({ taskName, startedAtIso, finishedAtIso }) }),
  reverseMotivation: () => req("/api/reverse-motivation", { method: "POST", body: JSON.stringify({}) }),
  aiDependency: (payload) => req("/api/ai-dependency", { method: "POST", body: JSON.stringify(payload) }),
  screenTime: (minutes) => req("/api/screen-time", { method: "POST", body: JSON.stringify({ minutes }) }),
  today: () => req("/api/today"),
  dailyDoc: (mode) => req("/api/daily-documentary", { method: "POST", body: JSON.stringify({ mode }) }),
  history: () => req("/api/history"),
  historyDay: (day) => req(`/api/history/${day}`),
  challengeComplete: () => req("/api/challenge/complete", { method: "POST", body: JSON.stringify({}) })
};