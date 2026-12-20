// Naplní úložiště: 40 týdnů průvodce + reprezentativní deníkové záznamy pro demo.
// Spuštění: npm run seed   (stávající záznamy nahradí ukázkovými)
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const weekDao = require("../dao/week-dao");
const { storageFolder } = require("../dao/storage-path");
const weeks = require("./weeks-data");

const hash = (s) => crypto.createHash("md5").update(s).digest("hex");
const weekId = (n) => hash(`week-${n}`);

// týdny
for (const [number, fetalDevelopment, recommendation] of weeks) {
  weekDao.save({ id: weekId(number), number, fetalDevelopment, recommendation });
}

// ukázkové záznamy – budoucí maminka Jana (první den poslední menstruace 29. 6. 2026, aktuálně 25. týden)
const entries = [
  [5, "2026-07-30", "Dneska mi to vyšlo! Dvě čárky na testu. Ještě to nikomu neříkám, jen manželovi. Jsem šťastná a trochu vyděšená zároveň."],
  [6, "2026-08-06", "Ráno mi bylo špatně, pomohl suchar a zázvorový čaj. Odpoledne už dobře, dala jsem si procházku v parku."],
  [8, "2026-08-19", "První ultrazvuk! Viděla jsem tlukoucí srdíčko. Lékařka říkala, že je vše v pořádku. Termín porodu stanoven na 5. 4. 2027."],
  [8, "2026-08-22", "Hodně spím, odpoledne jsem usnula už ve tři. Kyselinu listovou beru pravidelně."],
  [12, "2026-09-16", "Screening ve 12. týdnu – nízké riziko, ulevilo se mi. Miminko na ultrazvuku mávalo ručičkou. Řekli jsme to rodičům."],
  [16, "2026-10-14", "Začala jsem chodit na jógu pro těhotné, dvakrát týdně. Záda bolí míň."],
  [18, "2026-10-28", "Večer jsem poprvé ucítila jemné šimrání – jako bublinky. Asi to bylo miminko!"],
  [20, "2026-11-09", "Otázky na lékaře: 1) Je normální, že mě bolí třísla? 2) Můžu dál plavat? 3) Kdy test na cukrovku?"],
  [20, "2026-11-12", "Morfologický ultrazvuk v poradně (20. týden). Miminko měří 25 cm, váží asi 320 g, vše se vyvíjí správně. Bolest třísel je prý normální – rostou vazy. Plavat můžu."],
  [20, "2026-11-14", "Manžel poprvé ucítil kopnutí přes bříško. Brečeli jsme oba."],
  [22, "2026-11-25", "Otékají mi kotníky, odpoledne odpočívám s nohama nahoře. Pomáhá to."],
  [23, "2026-12-03", "Vybrali jsme kočárek. Přihlásila jsem se na předporodní kurz od ledna."],
  [25, "2026-12-15", "Objednaná na test cukrovky (oGTT) na 7. 1. Do té doby omezuji sladkosti – je to těžké před Vánoci."],
  [25, "2026-12-19", "Miminko je nejaktivnější večer, když ležím. Pustila jsem mu koledy a kopalo do rytmu."],
];

const entryFolder = storageFolder("entryList");
for (const file of fs.readdirSync(entryFolder)) {
  if (file.endsWith(".json")) fs.unlinkSync(path.join(entryFolder, file));
}
entries.forEach(([week, date, text], i) => {
  const entry = { id: hash(`entry-${i}`), weekId: weekId(week), text, date };
  fs.writeFileSync(path.join(entryFolder, `${entry.id}.json`), JSON.stringify(entry, null, 2), "utf8");
});

console.log(`Uloženo ${weeks.length} týdnů a ${entries.length} ukázkových záznamů.`);
