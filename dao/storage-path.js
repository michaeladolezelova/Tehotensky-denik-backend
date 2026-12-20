const path = require("path");
const fs = require("fs");

// Kořen úložiště lze přesměrovat proměnnou STORAGE_DIR (využívají to testy).
function storageFolder(name) {
  const root = process.env.STORAGE_DIR || path.join(__dirname, "storage");
  const folder = path.join(root, name);
  fs.mkdirSync(folder, { recursive: true });
  return folder;
}

module.exports = { storageFolder };
