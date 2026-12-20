const { command, AppError } = require("../command");
const { id } = require("../schemas");
const entryDao = require("../../dao/entry-dao.js");

const schema = { type: "object", properties: { id }, required: ["id"], additionalProperties: false };

// POST /entry/delete – trvale odstraní deníkový záznam (BUC 4)
async function deleteAbl(dtoIn) {
  // 2. smazání záznamu; A2 – záznam již neexistuje
  if (!entryDao.remove(dtoIn.id)) {
    throw new AppError(404, "entryNotFound", `entry with id ${dtoIn.id} does not exist`);
  }
  // 3. dtoOut – prázdný objekt
  return {};
}

module.exports = command(schema, deleteAbl);
