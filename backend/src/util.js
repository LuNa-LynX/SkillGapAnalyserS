export function nowIso() {
  return new Date().toISOString();
}

export function yyyyMmDdLocal() {
  // uses server local time; for India hosting you may want TZ env.
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export function safeJsonParse(s, fallback = null) {
  try { return JSON.parse(s); } catch { return fallback; }
}

export function requireString(x, name, maxLen = 800) {
  if (typeof x !== "string") return `${name} must be a string.`;
  if (!x.trim()) return `${name} is required.`;
  if (x.length > maxLen) return `${name} is too long (max ${maxLen}).`;
  return null;
}

export function requireOneOf(x, name, allowed) {
  if (!allowed.includes(x)) return `${name} must be one of: ${allowed.join(", ")}`;
  return null;
}