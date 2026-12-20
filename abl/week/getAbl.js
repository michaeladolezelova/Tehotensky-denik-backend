const { command, AppError } = require("../command");
const { id } = require("../schemas");
const weekDao = require("../../dao/week-dao.js");

const schema = { type: "object", properties: { id }, required: ["id"], additionalProperties: false };

// GET /week/get?id=… – detail jednoho týdne (BUC 1)
async function getAbl(dtoIn) {
  // 2. načtení týdne
  const week = weekDao.get(dtoIn.id);
  if (!week) throw new AppError(404, "weekNotFound", `week with id ${dtoIn.id} does not exist`);
  // 3. dtoOut – týden
  return week;
}

module.exports = command(schema, getAbl);
