const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");

// testy běží nad dočasným úložištěm, aby nezasahovaly do demo dat
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "denik-test-"));
process.env.STORAGE_DIR = tmp;
require("../scripts/seed");
const app = require("../app");

let server;
let port;

test.before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  port = server.address().port;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  fs.rmSync(tmp, { recursive: true, force: true });
});

async function call(method, url, body) {
  const res = await fetch(`http://127.0.0.1:${port}${url}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : {} };
}

async function week(number) {
  const res = await call("GET", "/week/list");
  return res.body.itemList.find((w) => w.number === number);
}

test("week/list vrací 40 týdnů seřazených podle čísla", async () => {
  const res = await call("GET", "/week/list");
  assert.equal(res.status, 200);
  assert.equal(res.body.itemList.length, 40);
  assert.deepEqual(res.body.itemList.map((w) => w.number), Array.from({ length: 40 }, (_, i) => i + 1));
});

test("week/get vrací detail a 404 pro neexistující týden", async () => {
  const w20 = await week(20);
  const ok = await call("GET", `/week/get?id=${w20.id}`);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.number, 20);
  const missing = await call("GET", `/week/get?id=${"a".repeat(32)}`);
  assert.equal(missing.status, 404);
  assert.equal(missing.body.code, "weekNotFound");
});

test("entry/create uloží záznam a entry/list ho vrátí u týdne", async () => {
  const w20 = await week(20);
  const created = await call("POST", "/entry/create", { weekId: w20.id, text: "  Test záznam  ", date: "2026-11-15" });
  assert.equal(created.status, 200);
  assert.equal(created.body.id.length, 32);
  assert.equal(created.body.text, "Test záznam");

  const list = await call("GET", `/entry/list?weekId=${w20.id}`);
  assert.ok(list.body.itemList.some((e) => e.id === created.body.id));
  const dates = list.body.itemList.map((e) => e.date);
  assert.deepEqual(dates, [...dates].sort().reverse(), "seřazeno od nejnovějšího");
});

test("entry/create odmítne chybějící text, dlouhý text, budoucí datum a neexistující týden", async () => {
  const w1 = await week(1);
  const noText = await call("POST", "/entry/create", { weekId: w1.id, text: "   ", date: "2026-01-01" });
  assert.equal(noText.body.code, "dtoInIsNotValid");
  const long = await call("POST", "/entry/create", { weekId: w1.id, text: "x".repeat(2001), date: "2026-01-01" });
  assert.equal(long.body.code, "dtoInIsNotValid");
  const future = await call("POST", "/entry/create", { weekId: w1.id, text: "a", date: "2999-01-01" });
  assert.equal(future.body.code, "invalidDate");
  const noWeek = await call("POST", "/entry/create", { weekId: "b".repeat(32), text: "a", date: "2026-01-01" });
  assert.equal(noWeek.body.code, "weekNotFound");
});

test("entry/delete smaže záznam, podruhé vrátí entryNotFound", async () => {
  const w3 = await week(3);
  const created = await call("POST", "/entry/create", { weekId: w3.id, text: "smazat", date: "2026-07-14" });
  const del = await call("POST", "/entry/delete", { id: created.body.id });
  assert.equal(del.status, 200);
  const again = await call("POST", "/entry/delete", { id: created.body.id });
  assert.equal(again.status, 404);
  assert.equal(again.body.code, "entryNotFound");
});

test("dtoInIsNotValid – nepovolený klíč, chybný typ a chybějící klíč", async () => {
  const w4 = await week(4);
  const extra = await call("POST", "/entry/create", { weekId: w4.id, text: "a", date: "2026-07-20", mood: "super" });
  assert.equal(extra.status, 400);
  assert.equal(extra.body.code, "dtoInIsNotValid");
  const wrong = await call("POST", "/entry/create", { weekId: 5, text: "" });
  assert.equal(wrong.body.code, "dtoInIsNotValid");
  assert.ok(wrong.body.validationError.length >= 3);
});

test("entry/update upraví text a datum, hlídá entryNotFound, invalidDate a weekNotFound", async () => {
  const w10 = await week(10);
  const w11 = await week(11);
  const created = await call("POST", "/entry/create", { weekId: w10.id, text: "původní", date: "2026-09-01" });
  const updated = await call("POST", "/entry/update", { id: created.body.id, text: " nový text ", weekId: w11.id });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.text, "nový text");
  assert.equal(updated.body.weekId, w11.id);
  assert.equal(updated.body.date, "2026-09-01");
  const future = await call("POST", "/entry/update", { id: created.body.id, date: "2999-01-01" });
  assert.equal(future.body.code, "invalidDate");
  const noWeek = await call("POST", "/entry/update", { id: created.body.id, weekId: "c".repeat(32) });
  assert.equal(noWeek.body.code, "weekNotFound");
  const missing = await call("POST", "/entry/update", { id: "d".repeat(32), text: "x" });
  assert.equal(missing.status, 404);
  assert.equal(missing.body.code, "entryNotFound");
});

test("entry/get vrací detail a entryNotFound", async () => {
  const w2 = await week(2);
  const created = await call("POST", "/entry/create", { weekId: w2.id, text: "detail", date: "2026-07-05" });
  const got = await call("GET", `/entry/get?id=${created.body.id}`);
  assert.equal(got.body.text, "detail");
  const missing = await call("GET", `/entry/get?id=${"e".repeat(32)}`);
  assert.equal(missing.body.code, "entryNotFound");
});

test("week/create, week/update a week/delete – celý CRUD týdne", async () => {
  // týdny 1–40 už existují → číslo 41 je mimo rozsah, 40 je obsazené
  const outOfRange = await call("POST", "/week/create", { number: 41, fetalDevelopment: "a", recommendation: "b" });
  assert.equal(outOfRange.body.code, "dtoInIsNotValid");
  const duplicate = await call("POST", "/week/create", { number: 40, fetalDevelopment: "a", recommendation: "b" });
  assert.equal(duplicate.body.code, "weekNumberAlreadyExists");

  // týden 39 nemá záznamy → smažeme ho a znovu vytvoříme
  const w39 = await week(39);
  const del = await call("POST", "/week/delete", { id: w39.id });
  assert.equal(del.status, 200);
  const created = await call("POST", "/week/create", { number: 39, fetalDevelopment: "Plod je zralý.", recommendation: "Odpočívejte." });
  assert.equal(created.status, 200);
  assert.equal(created.body.number, 39);

  const updated = await call("POST", "/week/update", { id: created.body.id, recommendation: "Mějte sbalenou tašku do porodnice." });
  assert.equal(updated.body.recommendation, "Mějte sbalenou tašku do porodnice.");
  assert.equal(updated.body.fetalDevelopment, "Plod je zralý.");
  const clash = await call("POST", "/week/update", { id: created.body.id, number: 38 });
  assert.equal(clash.body.code, "weekNumberAlreadyExists");

  // týden 20 má záznamy → smazání odmítne
  const w20 = await week(20);
  const hasEntries = await call("POST", "/week/delete", { id: w20.id });
  assert.equal(hasEntries.body.code, "weekHasEntries");
  const missing = await call("POST", "/week/delete", { id: w39.id });
  assert.equal(missing.body.code, "weekNotFound");
});
