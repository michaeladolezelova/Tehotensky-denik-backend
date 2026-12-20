const { command } = require("../command");
const weekDao = require("../../dao/week-dao.js");

const schema = { type: "object", properties: {}, required: [], additionalProperties: false };

// GET /week/list – všechny týdny seřazené podle čísla (BUC 1, menu týdnů)
async function listAbl() {
  // 2. načtení všech týdnů; 3. dtoOut – itemList
  return { itemList: weekDao.list() };
}

module.exports = command(schema, listAbl);
