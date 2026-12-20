function pad(number) {
  return String(number).padStart(2, "0");
}

// dnešní datum ve tvaru YYYY-MM-DD (místní čas)
function todayKey(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// true, pokud je datum (YYYY-MM-DD) až po dnešku
function isAfterToday(dateStr, now = new Date()) {
  return String(dateStr) > todayKey(now);
}

module.exports = { todayKey, isAfterToday };
