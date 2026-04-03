import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import { openDb } from "./db.js";
import { nowIso, yyyyMmDdLocal, requireOneOf, requireString, clamp } from "./util.js";
import { runAI } from "./ai.js";
import {
  promptOverthink,
  promptReverseMotivation,
  promptAIDependency,
  promptDailyDocumentary
} from "./prompts.js";
import { computeOverthinkingIntensity, summarizeEvents, chooseMicroChallenge } from "./metrics.js";
import { ensureShieldWeek, onChallengeCompleted, getStreak } from "./streaks.js";

dotenv.config();

const PORT = Number(process.env.PORT || 8080);
const DB_FILE = process.env.DATABASE_FILE || "./data/brainmirror.sqlite";
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";
const AI_PROVIDER = (process.env.AI_PROVIDER || "gemini").toLowerCase();
const MAX_TEXT_LEN = Number(process.env.MAX_TEXT_LEN || 800);

const db = openDb(DB_FILE);

const app = express();
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(cors({
  origin: (origin, cb) => {
    // allow non-browser tools and same-origin
    if (!origin) return cb(null, true);
    if (origin === CORS_ORIGIN) return cb(null, true);
    return cb(null, false);
  },
  credentials: false
}));

function ensureDay(day) {
  db.prepare(`
    INSERT OR IGNORE INTO days(day, created_at, challenge_done)
    VALUES (?, ?, 0)
  `).run(day, nowIso());
  ensureShieldWeek(db, day);
}

function addEvent(day, type, payloadObj) {
  db.prepare(`
    INSERT INTO events(day, ts, type, payload)
    VALUES (?, ?, ?, ?)
  `).run(day, nowIso(), type, JSON.stringify(payloadObj ?? {}));
}

function aiConfig() {
  return {
    provider: (process.env.AI_PROVIDER || "local").toLowerCase()
  };
}

function errorRes(res, code, message, details = null) {
  return res.status(code).json({ ok: false, message, details });
}

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "brainmirror-backend" });
});

/**
 * A) Intent Check
 */
app.post("/api/intent", (req, res) => {
  const day = yyyyMmDdLocal();
  ensureDay(day);

  const { intent } = req.body ?? {};
  const allowed = ["Habit","Bored","Avoiding work","Stress","Notifications","Just checking"];
  const err = requireOneOf(intent, "intent", allowed);
  if (err) return errorRes(res, 400, err);

  addEvent(day, "intent", { intent });
  res.json({ ok: true });
});

/**
 * Focus bait test event (for metric)
 */
app.post("/api/focus-test", (req, res) => {
  const day = yyyyMmDdLocal();
  ensureDay(day);
  const { durationSec, taps, baitTaps, misTaps } = req.body ?? {};
  const d = clamp(Number(durationSec ?? 30), 10, 60);
  const t = clamp(Number(taps ?? 0), 0, 9999);
  const b = clamp(Number(baitTaps ?? 0), 0, 9999);
  const m = clamp(Number(misTaps ?? 0), 0, 9999);

  addEvent(day, "focus_test", { durationSec: d, taps: t, baitTaps: b, misTaps: m });
  res.json({ ok: true });
});

/**
 * B) Overthinking Simulator
 */
app.post("/api/overthink", async (req, res) => {
  const day = yyyyMmDdLocal();
  ensureDay(day);

  const { situation } = req.body ?? {};
  const err = requireString(situation, "situation", MAX_TEXT_LEN);
  if (err) return errorRes(res, 400, err);

  const prompt = promptOverthink(situation);
  const out = await runAI({ ...aiConfig(), prompt });

  if (!out.ok) {
    addEvent(day, "overthink", { situation, error: out.error });
    return errorRes(res, 502, "AI is unavailable right now. Try again soon.", out.error);
  }

  const thoughts = Array.isArray(out.data.thoughts) ? out.data.thoughts.slice(0, 6) : [];
  const conclusion = String(out.data.realisticConclusion ?? "").trim();
  if (thoughts.length !== 6 || !conclusion) {
    return errorRes(res, 502, "AI returned an unexpected format. Please retry.");
  }

  const intensity = computeOverthinkingIntensity(thoughts, conclusion);
  addEvent(day, "overthink", { situation, thoughts, conclusion, intensity });

  res.json({ ok: true, thoughts, conclusion, intensity });
});

/**
 * C) Procrastination Timer
 */
app.post("/api/procrastination/start", (req, res) => {
  const day = yyyyMmDdLocal();
  ensureDay(day);

  const { taskName, plannedDelayMin } = req.body ?? {};
  const err = requireString(taskName, "taskName", 120);
  if (err) return errorRes(res, 400, err);

  const pd = clamp(Number(plannedDelayMin ?? 0), 0, 60);
  addEvent(day, "procrastination_start", { taskName, plannedDelayMin: pd, startedAt: nowIso() });
  res.json({ ok: true });
});

app.post("/api/procrastination/finish", (req, res) => {
  const day = yyyyMmDdLocal();
  ensureDay(day);

  const { taskName, startedAtIso, finishedAtIso } = req.body ?? {};
  const err = requireString(taskName, "taskName", 120);
  if (err) return errorRes(res, 400, err);

  const startedAt = new Date(startedAtIso);
  const finishedAt = new Date(finishedAtIso || nowIso());
  if (isNaN(startedAt.getTime()) || isNaN(finishedAt.getTime())) {
    return errorRes(res, 400, "Invalid timestamps.");
  }

  const delayMinutes = clamp(Math.round((finishedAt - startedAt) / 60000), 0, 600);
  addEvent(day, "procrastination_finish", { taskName, startedAtIso, finishedAtIso: finishedAt.toISOString(), delayMinutes });

  res.json({ ok: true, delayMinutes });
});

/**
 * D) Reverse Motivation
 */
app.post("/api/reverse-motivation", async (req, res) => {
  const day = yyyyMmDdLocal();
  ensureDay(day);

  const prompt = promptReverseMotivation();
  const out = await runAI({ ...aiConfig(), prompt });

  if (!out.ok) {
    addEvent(day, "reverse_motivation", { error: out.error });
    return errorRes(res, 502, "AI is unavailable right now. Try again soon.", out.error);
  }

  const lines = Array.isArray(out.data.lines) ? out.data.lines.slice(0, 4) : [];
  if (lines.length !== 4) return errorRes(res, 502, "AI returned an unexpected format.");

  addEvent(day, "reverse_motivation", { lines });
  res.json({ ok: true, lines });
});

/**
 * E) AI Dependency Check
 */
app.post("/api/ai-dependency", async (req, res) => {
  const day = yyyyMmDdLocal();
  ensureDay(day);

  const { question, option1, option2, thinkFirst } = req.body ?? {};
  const e1 = requireString(question, "question", 200);
  if (e1) return errorRes(res, 400, e1);
  const e2 = requireString(option1, "option1", 120);
  if (e2) return errorRes(res, 400, e2);
  const e3 = requireString(option2, "option2", 120);
  if (e3) return errorRes(res, 400, e3);

  const prompt = promptAIDependency(question, [option1, option2]);
  const out = await runAI({ ...aiConfig(), prompt });

  if (!out.ok) {
    addEvent(day, "ai_dependency", { question, option1, option2, thinkFirst: !!thinkFirst, error: out.error });
    return errorRes(res, 502, "AI is unavailable right now. Try again soon.", out.error);
  }

  const suggestion = String(out.data.suggestion ?? "");
  const reason = String(out.data.reason ?? "");
  const nudge = String(out.data.nudge ?? "");
  if (!suggestion) return errorRes(res, 502, "AI returned an unexpected format.");

  addEvent(day, "ai_dependency", { question, option1, option2, thinkFirst: !!thinkFirst, suggestion, reason, nudge });
  res.json({ ok: true, suggestion, reason, nudge });
});

/**
 * Screen time manual input
 */
app.post("/api/screen-time", (req, res) => {
  const day = yyyyMmDdLocal();
  ensureDay(day);
  const { minutes } = req.body ?? {};
  const m = clamp(Number(minutes ?? 0), 0, 24 * 60);
  db.prepare("UPDATE days SET screen_time_minutes=? WHERE day=?").run(m, day);
  addEvent(day, "screen_time", { minutes: m });
  res.json({ ok: true });
});

/**
 * GET today summary: events + metrics + persona + challenge + streak
 */
app.get("/api/today", (req, res) => {
  const day = yyyyMmDdLocal();
  ensureDay(day);

  const events = db.prepare("SELECT ts, type, payload FROM events WHERE day=? ORDER BY id ASC").all(day);
  const summary = summarizeEvents(events);
  const streak = getStreak(db);

  // Ensure we have a challenge assigned for today
  const drow = db.prepare("SELECT challenge_text, challenge_metric, challenge_done, documentary_mode FROM days WHERE day=?").get(day);
  if (!drow.challenge_text) {
    const pick = chooseMicroChallenge(summary.metrics);
    db.prepare("UPDATE days SET challenge_text=?, challenge_metric=? WHERE day=?").run(pick.text, pick.metric, day);
  }

  // Store persona for history display
  db.prepare("UPDATE days SET persona=? WHERE day=?").run(summary.persona.name, day);

  const dayRow = db.prepare("SELECT * FROM days WHERE day=?").get(day);
  res.json({
    ok: true,
    day,
    events,
    metrics: summary.metrics,
    persona: summary.persona,
    challenge: {
      text: dayRow.challenge_text,
      metric: dayRow.challenge_metric,
      done: !!dayRow.challenge_done
    },
    screenTimeMinutes: dayRow.screen_time_minutes,
    streak
  });
});

/**
 * F) Daily Documentary
 */
app.post("/api/daily-documentary", async (req, res) => {
  const day = yyyyMmDdLocal();
  ensureDay(day);

  const { mode } = req.body ?? {};
  const allowed = ["Roast","Therapist","Documentary"];
  const err = requireOneOf(mode, "mode", allowed);
  if (err) return errorRes(res, 400, err);

  const events = db.prepare("SELECT type, payload FROM events WHERE day=? ORDER BY id ASC").all(day);
  const summary = summarizeEvents(events);

  const prompt = promptDailyDocumentary(mode, day, {
    metrics: summary.metrics,
    persona: summary.persona,
    intents: summary.intents.slice(-3),
    counts: {
      overthink: summary.intensities.length,
      procrastination: summary.delays.length,
      aiEvents: summary.aiEvents.length
    }
  });

  const out = await runAI({ ...aiConfig(), prompt });
  if (!out.ok) {
    addEvent(day, "daily_documentary", { mode, error: out.error });
    return errorRes(res, 502, "AI is unavailable right now. Try again soon.", out.error);
  }

  const lines = Array.isArray(out.data.lines) ? out.data.lines.slice(0, 12) : [];
  if (lines.length < 8) return errorRes(res, 502, "AI returned an unexpected format.");

  const text = lines.join("\n");
  db.prepare("UPDATE days SET documentary_mode=?, documentary_text=? WHERE day=?").run(mode, text, day);
  addEvent(day, "daily_documentary", { mode, lines });

  res.json({ ok: true, lines });
});

/**
 * H) Challenge completion + streak update
 */
app.post("/api/challenge/complete", (req, res) => {
  const day = yyyyMmDdLocal();
  ensureDay(day);

  db.prepare("UPDATE days SET challenge_done=1 WHERE day=?").run(day);
  addEvent(day, "challenge_complete", { done: true });
  onChallengeCompleted(db, day);

  const streak = getStreak(db);
  res.json({ ok: true, streak });
});

/**
 * I) History
 */
app.get("/api/history", (req, res) => {
  const rows = db.prepare(`
    SELECT day, persona, documentary_mode, challenge_done, screen_time_minutes
    FROM days
    ORDER BY day DESC
    LIMIT 30
  `).all();

  // Add compact metrics per day by summarizing events
  const out = rows.map(r => {
    const events = db.prepare("SELECT type, payload FROM events WHERE day=?").all(r.day);
    const summary = summarizeEvents(events);
    return {
      day: r.day,
      persona: r.persona ?? summary.persona.name,
      documentaryMode: r.documentary_mode ?? null,
      challengeDone: !!r.challenge_done,
      screenTimeMinutes: r.screen_time_minutes,
      metrics: summary.metrics
    };
  });

  res.json({ ok: true, days: out });
});

app.get("/api/history/:day", (req, res) => {
  const day = req.params.day;
  const dayRow = db.prepare("SELECT * FROM days WHERE day=?").get(day);
  if (!dayRow) return errorRes(res, 404, "Day not found.");

  const events = db.prepare("SELECT ts, type, payload FROM events WHERE day=? ORDER BY id ASC").all(day);
  const summary = summarizeEvents(events);

  res.json({
    ok: true,
    day,
    dayRow,
    events,
    metrics: summary.metrics,
    persona: summary.persona
  });
});

app.listen(PORT, () => {
  console.log(`BrainMirror backend running on http://localhost:${PORT}`);
  console.log(`CORS origin allowed: ${CORS_ORIGIN}`);
});