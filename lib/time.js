/**
 * Convert minutes since midnight (e.g. 300) to 12-hour format (e.g. "5:00 AM").
 */
export function minutesTo12Hour(minutes) {
  if (typeof minutes !== "number" || Number.isNaN(minutes)) return "";
  const clamped = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const hours24 = Math.floor(clamped / 60);
  const mins = clamped % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const paddedMins = String(mins).padStart(2, "0");
  return `${hours12}:${paddedMins} ${period}`;
}

/**
 * Convert a 24-hour "HH:MM" string to minutes since midnight.
 */
export function timeStringToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== "string" || !timeStr.includes(":")) {
    return null;
  }
  const [hStr, mStr] = timeStr.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (
    Number.isNaN(h) ||
    Number.isNaN(m) ||
    h < 0 ||
    h > 23 ||
    m < 0 ||
    m > 59
  ) {
    return null;
  }
  return h * 60 + m;
}

/**
 * Convert minutes since midnight to "HH:MM" for <input type="time"> or pickers.
 */
export function minutesToTimeString(minutes) {
  if (typeof minutes !== "number" || Number.isNaN(minutes)) return "";
  const clamped = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = String(Math.floor(clamped / 60)).padStart(2, "0");
  const m = String(clamped % 60).padStart(2, "0");
  return `${h}:${m}`;
}

/**
 * Return local today's date in "YYYY-MM-DD".
 */
export function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Format "YYYY-MM-DD" nicely for display (e.g. "Today, 4 Dec" or "Fri, 4 Dec 2026").
 */
export function formatDateDisplay(dateStr) {
  if (!dateStr) return "";
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  const todayStr = getTodayDateString();

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tmrStr = `${tomorrow.getFullYear()}-${String(
    tomorrow.getMonth() + 1
  ).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;

  const formatted = date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  if (dateStr === todayStr) return `Today (${formatted})`;
  if (dateStr === tmrStr) return `Tomorrow (${formatted})`;
  return formatted;
}

/**
 * Format a time window [startMin, endMin] as "5:00 AM – 5:30 AM".
 */
export function formatTimeRange(startMin, endMin) {
  if (startMin === endMin) {
    return minutesTo12Hour(startMin);
  }
  return `${minutesTo12Hour(startMin)} – ${minutesTo12Hour(endMin)}`;
}
