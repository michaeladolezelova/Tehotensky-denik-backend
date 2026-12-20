const express = require("express");
const app = express();

const weekController = require("./controllers/week-controller");
const entryController = require("./controllers/entry-controller");

app.use(express.json()); // podpora pro application/json
app.use(express.urlencoded({ extended: true })); // podpora pro application/x-www-form-urlencoded

app.get("/", (req, res) => {
  res.send("Zápisník a průvodce těhotenstvím – API běží.");
});

app.use("/week", weekController);
app.use("/entry", entryController);

if (require.main === module) {
  const port = process.env.PORT ? Number(process.env.PORT) : 8000;
  app.listen(port, () => {
    console.log(`Těhotenský deník – server poslouchá na portu ${port}`);
  });
}

module.exports = app;
