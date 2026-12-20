const { command, AppError } = require("../command");
const { id } = require("../schemas");
const entryDao = require("../../dao/entry-dao.js");
const weekDao = require("../../dao/week-dao.js");

const schema = { type: "object", properties: { weekId: id }, required: [], additionalProperties: false };

// GET /entry/list?weekId=… – záznamy týdne od nejnovějšího (BUC 3);
// bez weekId vrátí všechny záznamy (stránka „Všechny záznamy“)
async function listAbl(dtoIn) {
  // 2. zadaný týden musí existovat
  if (dtoIn.weekId && !weekDao.get(dtoIn.weekId)) {
    throw new AppError(404, "weekNotFound", `week with id ${dtoIn.weekId} does not exist`);
  }
  // 3. načtení záznamů; 4. dtoOut – itemList
  return { itemList: entryDao.list({ weekId: dtoIn.weekId }) };
}

module.exports = command(schema, listAbl);
