const express = require("express");
const router = express.Router();

router.post("/create", require("../abl/entry/createAbl"));
router.get("/get", require("../abl/entry/getAbl"));
router.get("/list", require("../abl/entry/listAbl"));
router.post("/update", require("../abl/entry/updateAbl"));
router.post("/delete", require("../abl/entry/deleteAbl"));

module.exports = router;
