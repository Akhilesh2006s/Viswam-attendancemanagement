/**
 * Returns a date formatted as YYYY-MM-DD in a given timezone-agnostic way
 * (uses server local time; for multi-timezone deployments, pass an
 * explicit Date already adjusted to the desired timezone).
 */
function toDateKey(date = new Date()) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function diffInHours(start, end) {
  return (new Date(end) - new Date(start)) / (1000 * 60 * 60);
}

function diffInMinutes(start, end) {
  return Math.round((new Date(end) - new Date(start)) / (1000 * 60));
}

module.exports = { toDateKey, diffInHours, diffInMinutes };
