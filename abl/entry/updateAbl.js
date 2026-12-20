const { command, AppError } = require("../command");
const { id, longText, date } = require("../schemas");
const entryDao = require("../../dao/entry-dao.js");
const weekDao = require("../../dao/week-dao.js");
const { isAfterToday } = require("../../calendar");

const schema = {
  type: "object",
  properties: { id, weekId: id, text: longText, date },
  required: ["id"],
  additionalProperties: false,
};

// POST /entry/update – upraví text, datum nebo týden existujícího záznamu
async function updateAbl(dtoIn) {
  // 2. záznam musí existovat
  if (!entryDao.get(dtoIn.id)) {
    throw new AppError(404, "entryNotFound", `entry with id ${dtoIn.id} does not exist`);
  }
  // 3. nové datum musí být dnešní nebo v minulosti
  if (dtoIn.date && isAfterToday(dtoIn.date)) {
    throw new AppError(400, "invalidDate", "date must be current day or a day in the past");
  }
  // 4. nový týden musí existovat
  if (dtoIn.weekId && !weekDao.get(dtoIn.weekId)) {
    throw new AppError(400, "weekNotFound", `week with id ${dtoIn.weekId} does not exist`);
  }
  // 5. uložení změn; 6. dtoOut – upravený záznam
  const change = { ...dtoIn };
  if (change.text) change.text = change.text.trim();
  return entryDao.update(change);
}

module.exports = command(schema, updateAbl);
