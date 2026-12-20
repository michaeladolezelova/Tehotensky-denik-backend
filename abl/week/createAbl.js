const { command, AppError } = require("../command");
const { weekNumber, longText } = require("../schemas");
const weekDao = require("../../dao/week-dao.js");

const schema = {
  type: "object",
  properties: { number: weekNumber, fetalDevelopment: longText, recommendation: longText },
  required: ["number", "fetalDevelopment", "recommendation"],
  additionalProperties: false,
};

// POST /week/create – vytvoří nový týden průvodce
async function createAbl(dtoIn) {
  // 2. číslo týdne musí být jedinečné
  if (weekDao.getByNumber(dtoIn.number)) {
    throw new AppError(400, "weekNumberAlreadyExists", `week with number ${dtoIn.number} already exists`);
  }
  // 3. uložení týdne
  const week = weekDao.create({
    number: dtoIn.number,
    fetalDevelopment: dtoIn.fetalDevelopment.trim(),
    recommendation: dtoIn.recommendation.trim(),
  });
  // 4. dtoOut – uložený týden
  return week;
}

module.exports = command(schema, createAbl);
