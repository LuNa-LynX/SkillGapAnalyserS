import { clamp } from "./util.js";

function weekKey(dayStr) {
  // dayStr = YYYY-MM-DD; weekKey = YYYY-W##
  const d = new Date(dayStr + "T00:00:00");
  // ISO week calc
  const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((tmp - yearStart) / 86400000) + 1) / 7);
  return `${tmp.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export function ensureShieldWeek(db, today) {
  const wk = weekKey(today);
  const row = db.prepare("SELECT * FROM streaks WHERE id=1").get();
  if (!row.shield_week_key || row.shield_week_key !== wk) {
    db.prepare("UPDATE streaks SET shield_week_key=?, shield_available=1 WHERE id=1").run(wk);
  }
}

export function onChallengeCompleted(db, day) {
  // if already marked, no changes
  const dayRow = db.prepare("SELECT challenge_done FROM days WHERE day=?").get(day);
  if (!dayRow) return;

  const st = db.prepare("SELECT * FROM streaks WHERE id=1").get();
  const last = st.last_completed_day;

  // If this day already counted, do nothing
  if (last === day) return;

  let newCount = st.streak_count;

  // If consecutive day: +1 else reset to 1 (but allow shield for one miss/week)
  if (last) {
    const lastDate = new Date(last + "T00:00:00");
    const thisDate = new Date(day + "T00:00:00");
    const diffDays = Math.round((thisDate - lastDate) / 86400000);

    if (diffDays === 1) {
      newCount += 1;
    } else if (diffDays === 2 && st.shield_available === 1) {
      // Use shield to preserve streak across one miss
      newCount += 1;
      db.prepare("UPDATE streaks SET shield_available=0 WHERE id=1").run();
    } else {
      newCount = 1;
    }
  } else {
    newCount = 1;
  }

  newCount = clamp(newCount, 0, 9999);
  db.prepare("UPDATE streaks SET streak_count=?, last_completed_day=? WHERE id=1").run(newCount, day);
}

export function getStreak(db) {
  const st = db.prepare("SELECT streak_count, shield_available, last_completed_day FROM streaks WHERE id=1").get();
  return st ?? { streak_count: 0, shield_available: 1, last_completed_day: null };
}