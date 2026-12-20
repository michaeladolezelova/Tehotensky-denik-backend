const { command, AppError } = require("../command");
const { id } = require("../schemas");
const entryDao = require("../../dao/entry-dao.js");

const schema = { type: "object", properties: { id }, required: ["id"], additionalProperties: false };

// GET /entry/get?id=… – detail jednoho záznamu
async function getAbl(dtoIn) {
  // 2. načtení záznamu
  const entry = entryDao.get(dtoIn.id);
  if (!entry) throw new AppError(404, "entryNotFound", `entry with id ${dtoIn.id} does not exist`);
  // 3. dtoOut – záznam
  return entry;
}

module.exports = command(schema, getAbl);
