const SUBJECTS = [
  "Mathematics",
  "Physics",
  "Web app development",
  "Data structures",
  "Chemistry",
];

const PRIORITIES = ["high", "medium", "low"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function cleanString(value, maxLen) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return maxLen ? trimmed.slice(0, maxLen) : trimmed;
}

function normalizeEmail(value) {
  return cleanString(value, 254).toLowerCase();
}

function isValidEmail(email) {
  return EMAIL_RE.test(email);
}

function isValidDate(value) {
  if (!DATE_RE.test(value)) return false;
  const parsed = new Date(value + "T00:00:00Z");
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isValidTime(value) {
  return typeof value === "string" && TIME_RE.test(value);
}

function isValidSubject(value) {
  return SUBJECTS.includes(value);
}

function isValidPriority(value) {
  return PRIORITIES.includes(value);
}

function parseId(raw) {
  const num = Number(raw);
  return Number.isInteger(num) && num > 0 ? num : null;
}

module.exports = {
  SUBJECTS,
  PRIORITIES,
  cleanString,
  normalizeEmail,
  isValidEmail,
  isValidDate,
  isValidTime,
  isValidSubject,
  isValidPriority,
  parseId,
};
