const { command, AppError } = require("../command");
const { id, weekNumber, longText } = require("../schemas");
const weekDao = require("../../dao/week-dao.js");

const schema = {
  type: "object",
  properties: { id, number: weekNumber, fetalDevelopment: longText, recommendation: longText },
  required: ["id"],
  additionalProperties: false,
};

// POST /week/update – upraví atributy existujícího týdne
async function updateAbl(dtoIn) {
  // 2. týden musí existovat
  const current = weekDao.get(dtoIn.id);
  if (!current) throw new AppError(404, "weekNotFound", `week with id ${dtoIn.id} does not exist`);

  // 3. nové číslo týdne nesmí patřit jinému týdnu
  if (dtoIn.number !== undefined) {
    const other = weekDao.getByNumber(dtoIn.number);
    if (other && other.id !== dtoIn.id) {
      throw new AppError(400, "weekNumberAlreadyExists", `week with number ${dtoIn.number} already exists`);
    }
  }

  // 4. uložení změn
  const change = { ...dtoIn };
  if (change.fetalDevelopment) change.fetalDevelopment = change.fetalDevelopment.trim();
  if (change.recommendation) change.recommendation = change.recommendation.trim();
  // 5. dtoOut – upravený týden
  return weekDao.update(change);
}

module.exports = command(schema, updateAbl);
