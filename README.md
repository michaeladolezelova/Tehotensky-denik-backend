# Těhotenský deník – backend

Backend aplikace Zápisník a průvodce těhotenstvím (BCAA úkol #3 Backend).
Node.js + Express.js, vrstvy controller → ABL → DAO, data jako JSON soubory v `dao/storage`.
Aplikace je přístupná bez přihlášení.

Frontend (React) je v samostatném repozitáři: https://github.com/michaeladolezelova/Tehotensky-denik-frontend

## Spuštění (Node.js 18 nebo novější)

```bash
npm install
npm start        # http://localhost:8000
```

- `npm run seed` – vrátí testovací data do výchozího stavu (40 týdnů průvodce + 14 záznamů maminky Jany, 5.–25. týden)
- `npm test` – testy všech endpointů (běží nad dočasným úložištěm, demo data nemění)

## Endpointy

Express server, vrstvy controller → ABL → DAO, data jako JSON soubory v `server/dao/storage`.
Každý příkaz nejdřív ověří dtoIn podle schématu (AJV, `additionalProperties: false`), při chybě vrací `dtoInIsNotValid`.
Chybová odpověď má tvar `{ "code": "...", "message": "..." }`.

| Endpoint | Metoda | dtoIn | Chyby |
|---|---|---|---|
| `/week/create` | POST | `number`, `fetalDevelopment`, `recommendation` | `dtoInIsNotValid`, `weekNumberAlreadyExists` |
| `/week/get` | GET | `id` | `dtoInIsNotValid`, `weekNotFound` |
| `/week/list` | GET | – | `dtoInIsNotValid` |
| `/week/update` | POST | `id`, nepovinně `number`, `fetalDevelopment`, `recommendation` | `dtoInIsNotValid`, `weekNotFound`, `weekNumberAlreadyExists` |
| `/week/delete` | POST | `id` | `dtoInIsNotValid`, `weekNotFound`, `weekHasEntries` |
| `/entry/create` | POST | `weekId`, `text`, `date` | `dtoInIsNotValid`, `invalidDate`, `weekNotFound` |
| `/entry/get` | GET | `id` | `dtoInIsNotValid`, `entryNotFound` |
| `/entry/list` | GET | nepovinně `weekId` | `dtoInIsNotValid`, `weekNotFound` |
| `/entry/update` | POST | `id`, nepovinně `weekId`, `text`, `date` | `dtoInIsNotValid`, `entryNotFound`, `invalidDate`, `weekNotFound` |
| `/entry/delete` | POST | `id` | `dtoInIsNotValid`, `entryNotFound` |

Schémata:
- `week` – `id`, `number` (1–40, jedinečné), `fetalDevelopment`, `recommendation` (`dao/storage/weekList`)
- `entry` – `id`, `weekId` → week.id, `text` (1–2000 znaků), `date` (YYYY-MM-DD, ne v budoucnosti) (`dao/storage/entryList`)
- Vazba 1 : N – jeden týden má 0..N záznamů. Týden se záznamy nejde smazat (`weekHasEntries`).

DAO `week-dao.js`: `create`, `get`, `getByNumber`, `list`, `update`, `remove` (+ `save` pro seed).
DAO `entry-dao.js`: `create`, `get`, `list({ weekId })`, `update`, `remove`.

Ukázková volání všech endpointů jsou v `requests.http` (VS Code REST Client).

Texty průvodce jsou obecné informace pro demo a nenahrazují radu lékaře.
