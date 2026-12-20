const { command, AppError } = require("../command");
const { id } = require("../schemas");
const weekDao = require("../../dao/week-dao.js");
const entryDao = require("../../dao/entry-dao.js");

const schema = { type: "object", properties: { id }, required: ["id"], additionalProperties: false };

// POST /week/delete – smaže týden, pokud k němu nejsou deníkové záznamy
async function deleteAbl(dtoIn) {
  // 2. týden musí existovat
  if (!weekDao.get(dtoIn.id)) {
    throw new AppError(404, "weekNotFound", `week with id ${dtoIn.id} does not exist`);
  }
  // 3. k týdnu nesmí existovat žádný záznam (vazba entry.weekId -> week.id)
  const entryCount = entryDao.list({ weekId: dtoIn.id }).length;
  if (entryCount > 0) {
    throw new AppError(400, "weekHasEntries", `week with id ${dtoIn.id} has ${entryCount} diary entries and cannot be deleted`);
  }
  // 4. smazání; 5. dtoOut – prázdný objekt
  weekDao.remove(dtoIn.id);
  return {};
}

module.exports = command(schema, deleteAbl);
