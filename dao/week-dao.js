const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { storageFolder } = require("./storage-path");

// Schéma week (týden těhotenství): { id, number, fetalDevelopment, recommendation }
// Každý týden je uložen jako jeden JSON soubor v dao/storage/weekList/{id}.json

function folder() {
  return storageFolder("weekList");
}

function write(week) {
  fs.writeFileSync(path.join(folder(), `${week.id}.json`), JSON.stringify(week, null, 2), "utf8");
}

// create(week) -> week: vytvoří nový týden a vygeneruje mu id
function create(week) {
  try {
    week.id = crypto.randomBytes(16).toString("hex");
    write(week);
    return week;
  } catch (error) {
    throw { code: "failedToCreateWeek", message: error.message };
  }
}

// get(id) -> week | null: načte týden podle id
function get(weekId) {
  try {
    return JSON.parse(fs.readFileSync(path.join(folder(), `${weekId}.json`), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw { code: "failedToGetWeek", message: error.message };
  }
}

// getByNumber(number) -> week | null: načte týden podle čísla (1–40)
function getByNumber(number) {
  return list().find((week) => week.number === number) || null;
}

// update(week) -> week | null: přepíše zadané atributy existujícího týdne
function update(week) {
  try {
    const current = get(week.id);
    if (!current) return null;
    const updated = { ...current, ...week };
    write(updated);
    return updated;
  } catch (error) {
    throw { code: "failedToUpdateWeek", message: error.message };
  }
}

// remove(id) -> boolean: smaže týden; false, pokud neexistoval
function remove(weekId) {
  try {
    fs.unlinkSync(path.join(folder(), `${weekId}.json`));
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw { code: "failedToRemoveWeek", message: error.message };
  }
}

// list() -> week[]: všechny týdny seřazené podle čísla týdne
function list() {
  try {
    return fs
      .readdirSync(folder())
      .filter((file) => file.endsWith(".json"))
      .map((file) => JSON.parse(fs.readFileSync(path.join(folder(), file), "utf8")))
      .sort((a, b) => a.number - b.number);
  } catch (error) {
    throw { code: "failedToListWeeks", message: error.message };
  }
}

// save(week) -> week: zapíše týden se zadaným id (používá jen seed skript)
function save(week) {
  try {
    write(week);
    return week;
  } catch (error) {
    throw { code: "failedToSaveWeek", message: error.message };
  }
}

module.exports = { create, get, getByNumber, update, remove, list, save };
