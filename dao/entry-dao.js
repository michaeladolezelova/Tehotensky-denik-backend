const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { storageFolder } = require("./storage-path");

// Schéma entry (deníkový záznam): { id, weekId, text, date }
// Každý záznam je uložen jako jeden JSON soubor v dao/storage/entryList/{id}.json

function folder() {
  return storageFolder("entryList");
}

function write(entry) {
  fs.writeFileSync(path.join(folder(), `${entry.id}.json`), JSON.stringify(entry, null, 2), "utf8");
}

// create(entry) -> entry: vytvoří nový záznam a vygeneruje mu id
function create(entry) {
  try {
    entry.id = crypto.randomBytes(16).toString("hex");
    write(entry);
    return entry;
  } catch (error) {
    throw { code: "failedToCreateEntry", message: error.message };
  }
}

// get(id) -> entry | null: načte záznam podle id
function get(entryId) {
  try {
    return JSON.parse(fs.readFileSync(path.join(folder(), `${entryId}.json`), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw { code: "failedToGetEntry", message: error.message };
  }
}

// update(entry) -> entry | null: přepíše zadané atributy existujícího záznamu
function update(entry) {
  try {
    const current = get(entry.id);
    if (!current) return null;
    const updated = { ...current, ...entry };
    write(updated);
    return updated;
  } catch (error) {
    throw { code: "failedToUpdateEntry", message: error.message };
  }
}

// remove(id) -> boolean: smaže záznam; false, pokud neexistoval
function remove(entryId) {
  try {
    fs.unlinkSync(path.join(folder(), `${entryId}.json`));
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw { code: "failedToRemoveEntry", message: error.message };
  }
}

// list(filter) -> entry[]: záznamy (volitelně jen jednoho týdne) od nejnovějšího data
function list(filter = {}) {
  try {
    return fs
      .readdirSync(folder())
      .filter((file) => file.endsWith(".json"))
      .map((file) => JSON.parse(fs.readFileSync(path.join(folder(), file), "utf8")))
      .filter((entry) => !filter.weekId || entry.weekId === filter.weekId)
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  } catch (error) {
    throw { code: "failedToListEntries", message: error.message };
  }
}

module.exports = { create, get, update, remove, list };
