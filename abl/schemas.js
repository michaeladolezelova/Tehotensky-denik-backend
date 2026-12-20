// Společné části dtoInType
const id = { type: "string", pattern: "^[0-9a-f]{32}$" };
const weekNumber = { type: "integer", minimum: 1, maximum: 40 };
const longText = { type: "string", minLength: 1, maxLength: 2000, pattern: "\\S" };
const date = { type: "string", format: "date" };

module.exports = { id, weekNumber, longText, date };
