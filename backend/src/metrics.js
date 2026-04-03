import { clamp, safeJsonParse } from "./util.js";

const NEG_WORDS = [
  "hate","ruin","ruined","fail","failure","panic","anxiety","anxious",
  "cringe","embarrass","embarrassing","doom","hopeless","stupid","worse",
  "worst","angry","stress","stressed","catastrophe","disaster","awkward"
];

export function computeOverthinkingIntensity(thoughts, conclusion) {
  const text = [...thoughts, conclusion].join(" ");
  const len = text.length;

  const lower = text.toLowerCase();
  let negHits = 0;
  for (const w of NEG_WORDS) {
    const re = new RegExp(`\\b${w}\\b`, "g");
    const m = lower.match(re);
    if (m) negHits += m.length;
  }

  // Rules: length contributes up to 60, negativity hits up to 40.
  const lenScore = clamp(Math.round((len / 700) * 60), 0, 60);
  const negScore = clamp(negHits * 6, 0, 40);
  return clamp(lenScore + negScore, 0, 100);
}

export function computeDelayResistance(delays) {
  // delays in minutes for today
  if (delays.length === 0) return 70; // neutral-good if no delay recorded
  const avg = delays.reduce((a,b)=>a+b,0) / delays.length;

  // 0 min delay => 100; 15+ avg => ~20
  const score = 100 - (avg * 5.5);
  return clamp(Math.round(score), 0, 100);
}

export function computeThoughtNoise(intensityList) {
  if (intensityList.length === 0) return 20; // calm day
  const avg = intensityList.reduce((a,b)=>a+b,0) / intensityList.length;
  // more overthinking => higher noise (problem metric)
  return clamp(Math.round(avg), 0, 100);
}

export function computeFocusStability(focusTests) {
  // focus test: {durationSec, taps, baitTaps, misTaps}
  if (focusTests.length === 0) return 55;

  // Use latest test only
  const t = focusTests[focusTests.length - 1];
  const misRate = t.taps > 0 ? (t.misTaps / t.taps) : 0.5;
  const baitRate = t.taps > 0 ? (t.baitTaps / t.taps) : 0;

  // Good: low misRate, low baitRate
  const score = 100 - (misRate * 70 + baitRate * 40);
  return clamp(Math.round(score), 0, 100);
}

export function computeIntentClarity(intents, actions) {
  // Simple mapping: if intent is "Habit/Bored/Notifications/Just checking" and actions include AI-heavy => lower clarity.
  if (intents.length === 0) return 50;

  const lastIntent = intents[intents.length - 1];
  const aiCalls = actions.filter(a => ["overthink","reverse_motivation","ai_dependency","daily_documentary"].includes(a)).length;

  let base = 70;
  if (["Habit","Bored","Just checking","Notifications"].includes(lastIntent)) base = 55;
  if (lastIntent === "Avoiding work") base = 45;
  if (lastIntent === "Stress") base = 50;

  // AI calls reduce clarity slightly unless intent is "Stress" (therapist vibe ok)
  const penalty = (lastIntent === "Stress") ? aiCalls * 2 : aiCalls * 5;
  return clamp(Math.round(base - penalty), 0, 100);
}

export function computeAIRelianceIndex(aiEvents) {
  // Higher is worse problem metric (0..100)
  // Each AI event adds reliance unless "thinkFirst" is true for ai_dependency.
  if (aiEvents.length === 0) return 10;
  let points = 0;
  for (const e of aiEvents) {
    if (e.type === "ai_dependency") points += e.thinkFirst ? 10 : 25;
    else points += 18; // other AI usage
  }
  return clamp(points, 0, 100);
}

export function classifyPersona(metrics) {
  // Identify "problem metric" highest:
  // Thought Noise, Delay Resistance (inverse), Intent Clarity (inverse), AI Reliance (direct), Focus Stability (inverse)
  const problems = {
    "Overthinking Architect": metrics.thoughtNoise,
    "Professional Delayer": 100 - metrics.delayResistance,
    "Habit Loop Explorer": 100 - metrics.intentClarity,
    "AI Co-Pilot Addict": metrics.aiRelianceIndex,
    "Doom Tourist": 100 - metrics.focusStability
  };

  let best = "Habit Loop Explorer";
  let bestVal = -1;
  for (const [k,v] of Object.entries(problems)) {
    if (v > bestVal) { bestVal = v; best = k; }
  }

  const traitMap = {
    "Overthinking Architect": {
      traits: ["Builds mental skyscrapers fast", "Predicts 12 timelines", "Confuses drama for preparation"],
      growth: "Name one realistic next step. Then do the smallest version."
    },
    "Professional Delayer": {
      traits: ["Schedules the start of starting", "Negotiates with time", "Finds “just 5 mins more” daily"],
      growth: "Start for 2 minutes. Momentum does the rest."
    },
    "Habit Loop Explorer": {
      traits: ["Opens apps on autopilot", "Checks “just in case”", "Gets pulled by tiny triggers"],
      growth: "Add a 10-second pause before tapping anything."
    },
    "AI Co-Pilot Addict": {
      traits: ["Outsources tiny decisions", "Gets reassurance on demand", "Confuses speed with clarity"],
      growth: "Write 2 options first. Then ask AI only for tradeoffs."
    },
    "Doom Tourist": {
      traits: ["Clicks shiny bait", "Switches focus often", "Collects info without a plan"],
      growth: "One tab. One task. One timer. Repeat."
    }
  };

  return { name: best, ...traitMap[best] };
}

export function chooseMicroChallenge(metrics) {
  // Pick weakest metric (lower is worse), but AI reliance is inverted (lower reliance = better)
  const candidates = [
    { key: "focusStability", value: metrics.focusStability, text: "Do the 30s Focus Bait Test once, then close the app." },
    { key: "delayResistance", value: metrics.delayResistance, text: "Start a task for 2 minutes immediately. No negotiation." },
    { key: "intentClarity", value: metrics.intentClarity, text: "Before opening any app: say your intent out loud once." },
    { key: "thoughtNoise", value: 100 - metrics.thoughtNoise, text: "Write the boring conclusion first (1 sentence), then stop." },
    { key: "aiRelianceIndex", value: 100 - metrics.aiRelianceIndex, text: "Make one small decision today without asking AI." }
  ];

  candidates.sort((a,b)=>a.value - b.value);
  const pick = candidates[0];
  return { metric: pick.key, text: pick.text };
}

export function summarizeEvents(rows) {
  // rows: {type, payload}
  const intents = [];
  const delays = [];
  const intensities = [];
  const aiEvents = [];
  const focusTests = [];
  const actions = [];

  for (const r of rows) {
    const p = safeJsonParse(r.payload, {});
    actions.push(r.type);

    if (r.type === "intent") intents.push(p.intent);
    if (r.type === "procrastination_finish") delays.push(p.delayMinutes ?? 0);
    if (r.type === "overthink") intensities.push(p.intensity ?? 0);
    if (["overthink","reverse_motivation","ai_dependency","daily_documentary"].includes(r.type)) {
      if (r.type === "ai_dependency") aiEvents.push({ type: "ai_dependency", thinkFirst: !!p.thinkFirst });
      else aiEvents.push({ type: r.type });
    }
    if (r.type === "focus_test") focusTests.push(p);
  }

  const thoughtNoise = computeThoughtNoise(intensities);
  const delayResistance = computeDelayResistance(delays);
  const focusStability = computeFocusStability(focusTests);
  const intentClarity = computeIntentClarity(intents, actions);
  const aiRelianceIndex = computeAIRelianceIndex(aiEvents);

  const metrics = { focusStability, thoughtNoise, delayResistance, intentClarity, aiRelianceIndex };
  const persona = classifyPersona(metrics);
  return { intents, delays, intensities, aiEvents, focusTests, actions, metrics, persona };
}