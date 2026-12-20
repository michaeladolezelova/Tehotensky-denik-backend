const { command, AppError } = require("../command");
const { id, longText, date } = require("../schemas");
const entryDao = require("../../dao/entry-dao.js");
const weekDao = require("../../dao/week-dao.js");
const { isAfterToday } = require("../../calendar");

const schema = {
  type: "object",
  properties: { weekId: id, text: longText, date },
  required: ["weekId", "text", "date"],
  additionalProperties: false,
};

// POST /entry/create – vytvoří nový deníkový záznam k týdnu (BUC 2)
async function createAbl(dtoIn) {
  // 2. datum musí být dnešní nebo v minulosti
  if (isAfterToday(dtoIn.date)) {
    throw new AppError(400, "invalidDate", "date must be current day or a day in the past");
  }
  // 3. týden, ke kterému se záznam přiřazuje, musí existovat
  if (!weekDao.get(dtoIn.weekId)) {
    throw new AppError(400, "weekNotFound", `week with id ${dtoIn.weekId} does not exist`);
  }
  // 4. uložení záznamu; 5. dtoOut – uložený záznam
  return entryDao.create({ weekId: dtoIn.weekId, text: dtoIn.text.trim(), date: dtoIn.date });
}

module.exports = command(schema, createAbl);
