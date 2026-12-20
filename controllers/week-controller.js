const express = require("express");
const router = express.Router();

router.post("/create", require("../abl/week/createAbl"));
router.get("/get", require("../abl/week/getAbl"));
router.get("/list", require("../abl/week/listAbl"));
router.post("/update", require("../abl/week/updateAbl"));
router.post("/delete", require("../abl/week/deleteAbl"));

module.exports = router;
