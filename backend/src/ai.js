import { safeJsonParse } from "./util.js";

// --- Local offline generators ---
function localOverthink(prompt) {
  // crude extract of situation
  const m = prompt.match(/Situation:\s*"([\s\S]*)"/i);
  const situation = (m?.[1] || "something happened").trim();

  const ramps = [
    "This is probably nothing… unless it’s everything.",
    "Wait, what if that meant something *specific*?",
    "Okay but what if I said something wrong earlier too?",
    "Now I'm replaying the whole conversation in 4K.",
    "What if everyone secretly agreed I'm the problem?",
    "Cool, so my reputation is over. Nice knowing me."
  ];

  const thoughts = ramps.map((t, i) => {
    const spice = i >= 3 ? " Like… this is giving catastrophe energy." : "";
    return `About "${situation}": ${t}${spice}`;
  });

  const realisticConclusion =
    `Most likely: they're busy, tone is hard to read, and nothing is on fire. ` +
    `Send one normal message or do your next task and move on.`;

  const negativityWords = ["catastrophe", "problem", "fire"];
  return { thoughts, realisticConclusion, negativityWords };
}

function localReverseMotivation() {
  return {
    lines: [
      "Sure, wait for motivation to arrive by courier… any day now.",
      "You could start now, but then you'd lose your hobby: delaying.",
      "Future-you is already tired. Do it for that poor person.",
      "Start for 2 minutes. If it’s awful, you can complain afterward."
    ]
  };
}

function localAIDependency(prompt) {

  const o1 = prompt.match(/1\)\s*"([^"]*)"/)?.[1] || "Option 1";
  const o2 = prompt.match(/2\)\s*"([^"]*)"/)?.[1] || "Option 2";

  const score = (s) => {
    const len = s.trim().length;
    const concrete = /\b(today|now|minutes|call|write|start|finish|submit|email)\b/i.test(s) ? 10 : 0;
    return concrete - (len / 20);
  };

  const pick = score(o1) >= score(o2) ? o1 : o2;
  return {
    suggestion: `Pick: "${pick}".`,
    reason: "It seems more actionable and easier to start.",
    nudge: "You already listed options—trust your brain and take one step."
  };
}

function localDailyDoc(prompt) {

  const mode = prompt.match(/Mode:\s*(Roast|Therapist|Documentary)/i)?.[1] || "Documentary";

  const opener =
    mode === "Roast"
      ? "Tonight on BrainMirror: one human vs. the urge to scroll."
      : mode === "Therapist"
      ? "Today, you practiced noticing your patterns. That’s progress."
      : "In a world where notifications hunt in packs… one user resisted.";

  const lines = [
    opener,
    "A bold Intent Check occurred. The brain said: “just checking.”",
    "Then came the classic: tiny decision, huge emotional budget.",
    "Overthinking rose like background music you didn’t request.",
    "A procrastination timer negotiated with time like a lawyer.",
    "AI was consulted… but at least options were written first.",
    "Metrics updated. The persona card nodded dramatically.",
    "A micro-challenge appeared: small, doable, annoyingly effective.",
    "And somewhere… focus returned for a few precious seconds.",
    "End scene: tomorrow is another episode. Try the 2-minute start."
  ];

  return { lines };
}


export async function runAI({ provider, prompt }) {
  if (provider === "local") {

    if (prompt.includes('"thoughts"') && prompt.includes("Situation:")) {
      return { ok: true, data: localOverthink(prompt) };
    }
    if (prompt.includes('"lines"') && prompt.toLowerCase().includes("sarcastic")) {
      return { ok: true, data: localReverseMotivation() };
    }
    if (prompt.includes('"suggestion"') && prompt.includes("User options")) {
      return { ok: true, data: localAIDependency(prompt) };
    }
    if (prompt.includes("Netflix-style") || prompt.includes("Daily")) {
      return { ok: true, data: localDailyDoc(prompt) };
    }
    return { ok: false, error: "Local AI could not detect task type." };
  }
  return { ok: false, error: "No AI provider configured. Set AI_PROVIDER=local." };
}