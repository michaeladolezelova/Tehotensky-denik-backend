const { validateDtoIn } = require("./validation");

// Chyba příkazu – ABL ji vyhodí, command() z ní udělá odpověď { code, message }
class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

// Společná kostra každého příkazu:
// 1. validace dtoIn (chyba dtoInIsNotValid), 2.–n. logika příkazu v abl(), poslední krok vrátí dtoOut.
function command(schema, abl) {
  return async function (req, res) {
    try {
      const dtoIn = { ...(req.method === "GET" ? req.query : req.body) };
      const validationError = validateDtoIn(schema, dtoIn);
      if (validationError) {
        res.status(400).json({ code: "dtoInIsNotValid", message: "dtoIn is not valid", validationError });
        return;
      }
      res.json(await abl(dtoIn));
    } catch (e) {
      const status = e instanceof AppError ? e.status : 500;
      res.status(status).json({ code: e.code || "unexpectedError", message: e.message });
    }
  };
}

module.exports = { command, AppError };
