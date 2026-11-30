# 8. nedēļas praktiskais uzdevums — CampusFlow: testi un CI

## Mērķis

Pievienot CampusFlow **automātiskus testus** un panākt, ka tos pēc katra `git push` palaiž **GitHub**:

| Kas | Līdz šim (`week07-react-data`) | Tagad (`week08-tests`) |
|---|---|---|
| Kā pārbaudāt, ka filtrs, datumi un validācija strādā | ar rokām pārlūkā | `npm test` — sekundes laikā |
| Kur dzīvo filtra loģika | `ProjectList.tsx` iekšā | tīra funkcija `src/projectFilter.ts` |
| Kā pārbaudāt pogu | klikšķināt pārlūkā | komponenšu tests ar Testing Library |
| Kas pārbauda pēc `git push` | neviens | GitHub Actions: lint → build → testi |

Lietotājam lapai jāizskatās un jāstrādā **tāpat kā 7. nedēļā**.

Mācīšanās un praktiskā darba laikā ir atļauts izmantot:

- oficiālo dokumentāciju ([Vitest — Getting Started](https://vitest.dev/guide/), [Testing Library — React](https://testing-library.com/docs/react-testing-library/intro/), [Testing Library — Queries](https://testing-library.com/docs/queries/about/), [GitHub Actions — Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax));
- meklētājprogrammas;
- pamācības;
- mākslīgā intelekta rīkus.

Individuālā refleksija jāizpilda **patstāvīgi, neizmantojot mākslīgā intelekta rīkus**.

---

## 0. Pirms sākat

Ja 7. nedēļas uzdevums (`week07-react-data`) vēl nav pabeigts — **vispirms pabeidziet to**. Šis uzdevums balstās uz tā rezultātu.

Nepieciešama **Node.js 20.19+ vai 22.12+** (`node -v`).

---

## 1. Jaunā mape `week08-tests`

1. Repozitorija saknē nokopējiet mapi `week07-react-data` un nosauciet kopiju `week08-tests`.
2. Kopijā **izdzēsiet** mapes `node_modules` un `dist` (ja tās ir).
3. `package.json` laukā `"name"` ierakstiet `"week08-tests"`.
4. Mapē `week08-tests` palaidiet:

```bash
npm install
npm install -D vitest@4 jsdom@27 @testing-library/react@16 @testing-library/dom@10 @testing-library/user-event@14
npm run dev
```

Pārliecinieties, ka lapa strādā tāpat kā 7. nedēļā.

**Versijas rakstiet tieši tā** — `vitest@4` un `jsdom@27`. Jaunākās versijas (Vitest 5, jsdom 31) prasa Node 22. Ar Node 20 `npm install` tās uzinstalē (tikai brīdinājums *EBADENGINE*), bet `npm test` krīt ar *Failed to start forks worker* — pat tie testi, kuriem DOM nav vajadzīgs. Pārbaudīts.

5. `src/App.tsx` atslēgu nomainiet uz `campusflow.week08.localProjects`.

---

## 2. Git kontrolpunkti

### Obligātie minimālie kontrolpunkti

1. `Create week08-tests from week07-react-data`
2. `Add Vitest and test the project filter`
3. `Test dates and form validation`
4. `Add component tests`
5. `Run lint, build and tests in GitHub Actions`

Commit ziņojumiem nav obligāti precīzi jāsakrīt ar šiem piemēriem, taču katram kontrolpunktam jāatspoguļo būtisks paveiktā darba posms.

Nav pieļaujams viss darbs vienā noslēguma commit.

---

## 3. Noteikumi šim uzdevumam

Paliek spēkā iepriekšējo nedēļu noteikumi — **aizliegts**:

- `any`, `// @ts-ignore`, `// @ts-expect-error` — **arī testos**;
- `as` API datiem, `localStorage` datiem un adreses parametriem;
- izslēgt `strict` vai citus `tsconfig` iestatījumus;
- `useEffect` ārpus `useFetch.ts` un `Layout.tsx`.

Šonedēļ:

- testa faili atrodas **blakus** failam, ko tie pārbauda, un beidzas ar `.test.ts` vai `.test.tsx` (piem., `src/validation.ts` → `src/validation.test.ts`);
- testos **nemainiet** pārbaudāmo kodu, lai tests „izietu”. Ja tests krīt, vispirms noskaidrojiet, kurš kļūdās — tests vai kods;
- **vienīgā** izmaiņa lietotnes kodā: filtrs pāriet uz `src/projectFilter.ts` (5. sadaļa).

Pārbaude tagad ir **trīs** komandas:

```bash
npm run lint
npm run build
npm test
```

---

## 4. Vitest iestatīšana

### 4.1. `vite.config.ts`

```ts
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // Komponenšu testiem vajag DOM. jsdom to imitē Node.js vidē — bez pārlūka.
    environment: "jsdom",
  },
});
```

Mainās divas lietas: `defineConfig` tagad nāk no `"vitest/config"` (nevis `"vite"`), un ir klāt bloks `test`.

### 4.2. `package.json` skripti

```json
"scripts": {
  "dev": "vite",
  "build": "tsc -b && vite build",
  "lint": "oxlint",
  "test": "vitest run",
  "test:watch": "vitest",
  "preview": "vite preview"
}
```

- `npm test` — palaiž visus testus **vienreiz** un beidz. To izmantos arī GitHub;
- `npm run test:watch` — paliek ieslēgts un palaiž testus no jauna katru reizi, kad saglabājat failu. Ērti darba laikā.

Vitest pats atrod visus failus `*.test.ts` un `*.test.tsx`. Tie **netiek** iekļauti lapā (`dist`), bet `npm run build` (`tsc -b`) pārbauda arī to tipus.

---

## 5. Pirmais tests: projektu filtrs

Šobrīd filtrs ir paslēpts `ProjectList.tsx` iekšā. Komponenti testēt ir grūtāk nekā funkciju, tāpēc filtru iznesam **tīrā funkcijā** — bez React, bez DOM: ieeja → izeja.

`src/projectFilter.ts`:

```ts
import type { Project, ProjectFilter } from "./types.ts";

export function filterProjects(projects: readonly Project[], filter: ProjectFilter): Project[] {
  if (filter === "all") return [...projects];
  return projects.filter((project) => project.status === filter);
}
```

`ProjectList.tsx` rindu `const visible = filter === "all" ? ... : ...;` aizstājiet ar:

```tsx
const visible = filterProjects(state.data, filter);
```

`src/projectFilter.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { filterProjects } from "./projectFilter.ts";
import type { Project } from "./types.ts";

// Testa dati: mazs, pašu uzrakstīts saraksts — nevis public/api/projects.json, kas mainās.
function project(id: string, status: Project["status"]): Project {
  return { id, title: `Project ${id}`, description: "Test project", category: "Frontend", status, dueDate: "2026-12-01", progress: 50 };
}

const projects = [project("a", "active"), project("b", "done"), project("c", "active")];

describe("filterProjects", () => {
  it("returns every project for 'all'", () => {
    expect(filterProjects(projects, "all")).toHaveLength(3);
  });

  it("returns only active projects for 'active'", () => {
    expect(filterProjects(projects, "active").map((p) => p.id)).toEqual(["a", "c"]);
  });
});
```

Kas ir kas:

- **`describe`** — grupa: „par ko ir šie testi”;
- **`it`** — viens tests: viens apgalvojums par to, kā kodam jāuzvedas. Nosaukums ir teikums: *„it returns only active projects…”*;
- **`expect(...).toBe(...)`** — salīdzina ar `===` (skaitļi, teksts, `true`/`false`);
- **`expect(...).toEqual(...)`** — salīdzina **saturu** (masīvi, objekti). Divi dažādi masīvi `["a"]` un `["a"]` nav `toBe`, bet ir `toEqual`;
- **`toHaveLength(n)`** — masīva garums.

Palaidiet `npm test`. Jāredz `Tests 2 passed`.

Pievienojiet vēl **vismaz divus** testus pats: filtrs `"done"` un gadījums, kad nekas neatbilst (tukšs masīvs).

---

## 6. Datumi: „šodiena” kā parametrs

`daysUntil(iso, today)` no `src/format.ts` jau pieņem `today` kā otro parametru (ar noklusējumu `new Date()`). Tieši tas padara to testējamu: testā **jūs** izlemjat, kura diena ir „šodien”.

`src/format.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { daysUntil } from "./format.ts";

describe("daysUntil", () => {
  const today = new Date(2026, 10, 16); // 16. novembris — mēneši JavaScript skaitās no 0!

  it("returns 0 for today", () => {
    expect(daysUntil("2026-11-16", today)).toBe(0);
  });

  it("counts days into the future", () => {
    expect(daysUntil("2026-11-20", today)).toBe(4);
  });
});
```

Pievienojiet pats vismaz trīs: pagātnes datums (negatīvs skaitlis), pāri mēneša robežai (`"2026-12-01"` → `15`), un ka diennakts laiks netraucē (`new Date(2026, 10, 16, 23, 59)` un `"2026-11-17"` → `1`).

Vienam testam vairākas ievades vienā rindā — `it.each` (neobligāti; importā pievienojiet `describeWeather`):

```ts
it.each([
  [0, "Clear sky"],
  [63, "Rain"],
  [42, "Unknown"],
])("code %i → %s", (code, text) => {
  expect(describeWeather(code)).toBe(text);
});
```

---

## 7. Formas validācija

`validate()` no `src/validation.ts` ir jau tīra funkcija (5. nedēļā to tā uzrakstījām). Tagad pārbaudām, ka tā dara to, ko sola.

Paņēmiens: viena **derīga** forma, un katrs tests nomaina **tikai vienu** lauku. Tad zināt, kas tieši tiek pārbaudīts.

`src/validation.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { validate, type FormValues } from "./validation.ts";

const valid: FormValues = {
  title: "Portfolio",
  description: "A small portfolio site",
  category: "Frontend",
  dueDate: "2026-12-01",
  progress: "40",
};

describe("validate", () => {
  it("accepts a valid form and builds a project", () => {
    const result = validate(valid);
    expect(result.ok).toBe(true);
    if (!result.ok) return; // sašaurina tipu — tāpat kā LoadState
    expect(result.project.progress).toBe(40);
    expect(result.project.status).toBe("active");
  });

  it("rejects a title shorter than 3 characters", () => {
    const result = validate({ ...valid, title: "ab" });
    expect(result).toEqual({ ok: false, errors: { title: "Title must be at least 3 characters." } });
  });
});
```

Pievienojiet pats **vismaz piecus**:

- tieši 3 rakstzīmes nosaukumā — **pieņem** (robeža!);
- `progress: "100"` → `status` ir `"done"`;
- apraksts 201 rakstzīme (`"x".repeat(201)`) → kļūda `description`;
- nezināma kategorija (`"Python"`) → kļūda `category`;
- progress `""`, `"-1"`, `"101"`, `"50.5"`, `"abc"` → kļūda `progress` (der `it.each`).

**`if (!result.ok) return;`** nav skaistumam. Bez tā `result.project` dod `tsc` kļūdu (sk. 10. sadaļas 4. izmēģinājumu).

---

## 8. Komponenšu testi

Testing Library uzzīmē komponenti **jsdom** vidē un ļauj to meklēt tā, kā to redz lietotājs: pēc lomas un nosaukuma (`getByRole("button", { name: "Done" })`), nevis pēc CSS klases.

`src/components/ProjectFilters.test.tsx`:

```tsx
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ProjectFilters from "./ProjectFilters.tsx";

// Pēc katra testa noņem uzzīmēto komponenti, citādi nākamais tests redz arī iepriekšējās pogas.
afterEach(cleanup);

describe("ProjectFilters", () => {
  it("marks the current filter as pressed", () => {
    render(<ProjectFilters current="active" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Active" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "All" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("calls onChange with the clicked filter", async () => {
    const onChange = vi.fn();
    render(<ProjectFilters current="all" onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("done");
  });
});
```

Kas ir kas:

- **`render(...)`** — uzzīmē komponenti; **`screen`** — viss, kas uzzīmēts;
- **`getByRole`** — atrod **tieši vienu** elementu; ja nav neviena vai ir vairāki, tests krīt ar paskaidrojumu;
- **`vi.fn()`** — viltus funkcija, kas atceras, kā to izsauca. Ar to pārbaudām props-funkcijas (`onChange`, `onRetry`), neko īstu nedarot;
- **`await userEvent.click(...)`** — klikšķis kā lietotājam. `await` ir obligāts (sk. 10. sadaļas 3. izmēģinājumu);
- **`afterEach(cleanup)`** — mūsu iestatījumos Testing Library **pati netīra** (pārbaudīts). Bez šīs rindas otrais tests krīt.

Otrais komponenšu tests — pats: `src/components/ErrorBox.test.tsx` (`ErrorBox` ir `StateBox.tsx`). Divi testi:

1. paziņojuma teksts ir redzams (`screen.getByRole("alert").textContent` satur `message`);
2. klikšķis uz **Try again** izsauc `onRetry` vienu reizi.

---

## 9. GitHub Actions: testi pēc katra push

1. **Repozitorija saknē** (tur, kur ir mapes `week01-…`, `week07-react-data`, `week08-tests`) izveidojiet mapes `.github/workflows/`.
2. Ielieciet tur failu `week08-tests.yml` no šīs paketes (to pašu saturu, ko zemāk). **Atkāpes YAML failā ir nozīmīgas** — kopējiet failu, nevis pārrakstiet no ekrāna.

```yaml
name: week08-tests

on:
  push:
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest

    defaults:
      run:
        working-directory: week08-tests

    steps:
      - name: Get the code
        uses: actions/checkout@v7

      - name: Install Node.js
        uses: actions/setup-node@v7
        with:
          node-version: 22

      - name: Install packages
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Type-check and build
        run: npm run build

      - name: Run tests
        run: npm test
```

Kas ir kas:

- **`on: push`** — palaist katru reizi, kad kāds dara `git push`;
- **`runs-on: ubuntu-latest`** — GitHub iedod tīru Linux datoru. Tajā nav nekā no jūsu datora — ne `node_modules`, ne Node;
- **`working-directory: week08-tests`** — visas `run` komandas izpildās jūsu mapē. Uz `uses` soļiem tas **neattiecas**;
- **`npm ci`** — instalē **tieši** tās versijas, kas ierakstītas `package-lock.json` (tāpēc `package-lock.json` jābūt repozitorijā);
- ja **kāds** solis krīt, nākamie netiek palaisti, un viss palaidiens ir neveiksmīgs.

3. Commit + push. GitHub atveriet repozitoriju → cilne **Actions** → `week08-tests` → jaunākais palaidiens. Atverot to, redzams katrs solis un tā izvade.

Svarīgi:

- **GitHub darbplūsmas meklē tikai `.github/workflows/` repozitorija saknē** (GitHub Docs). Fails `week08-tests/.github/workflows/…` netiks palaists vispār — un kļūdu neredzēsiet, *Actions* cilnē vienkārši nekā nebūs;
- **mapes nosaukums sākas ar punktu:** `.github`, nevis `github`; `workflows` — daudzskaitlī;
- repozitorijam jābūt GitHub (tas, kurā jau strādājat). Publiskā repozitorijā standarta GitHub Actions datori ir bez maksas; privātā tiek patērēts konta bezmaksas apjoms (GitHub Docs → *Billing → GitHub Actions*). Šis palaidiens aizņem dažas minūtes.

---

## 10. Izmēģiniet un pierakstiet, ko redzat (vajadzēs refleksijā)

Katru izmēģinājumu pēc tam **atjaunojiet**.

1. **Salauziet kodu, ne testu.** `src/validation.ts` nomainiet `title.length < 3` uz `title.length < 2`. `npm test`. Kurš tests krīt? Ko rāda rindas ar `-` (*Expected*) un `+` (*Received*)? Kurš tests **neuzķēra** šo izmaiņu, un kāpēc?
2. **Bez `cleanup`.** `ProjectFilters.test.tsx` izdzēsiet `afterEach(cleanup);`. `npm test`. Kāda ir kļūda? Kāpēc krīt **otrais** tests, nevis pirmais?
3. **Bez `await`.** Atjaunojiet `cleanup`. Rindā `await userEvent.click(...)` izdzēsiet `await`. `npm test`. Ko saka tests? Ko saka `npm run lint`?
4. **Tipa kļūda testā.** `validation.test.ts` pirmajā testā izdzēsiet rindu `if (!result.ok) return;`. Palaidiet `npm test`, tad `npm run build`. Kas kuram ir taisnība — un kāpēc GitHub Actions ir abas komandas?
5. **Sarkans GitHub.** Ar 1. izmēģinājuma salauzto kodu izveidojiet commit `Break validation on purpose` un push. Ko rāda **Actions** cilne? Kurš solis krita un kuri netika palaisti? Tad izlabojiet, commit + push — un pārliecinieties, ka jaunākais palaidiens ir veiksmīgs.

---

## 11. Pārbaude

7. nedēļas pārbaudes (TASK 10. sadaļa) jāiztur arī tagad — lapa nav mainījusies.

Jaunas pārbaudes:

1. `npm test` — visi testi iziet, **vismaz 15 testi** kopā (3 testu faili funkcijām + 2 komponentēm).
2. Katram testa failam: salauzts kods → **vismaz viens** tests šajā failā kļūst sarkans (izmēģiniet ar vienu izmaiņu katrā).
3. `npm run build` — bez kļūdām (pārbauda arī testu tipus).
4. `npm run lint` — bez brīdinājumiem.
5. `ProjectList.tsx` izmanto `filterProjects`; filtrs pārlūkā strādā tāpat kā iepriekš (All / Active / Done).
6. `.github/workflows/week08-tests.yml` atrodas **repozitorija saknē**.
7. GitHub → **Actions**: jaunākais palaidiens ir veiksmīgs, un tajā redzami visi četri `run` soļi.
8. Vēsturē ir 10. sadaļas 5. izmēģinājuma neveiksmīgais palaidiens **un** pēc tā — veiksmīgs.

---

## 12. Mākslīgā intelekta izmantošana

Mācīšanās un praktiskā darba laikā mākslīgā intelekta izmantošana ir atļauta.

Aizpildiet `AI_USAGE.md` pirms darba iesniegšanas.

Nav nepieciešams pievienot pilnas sarakstes ar mākslīgā intelekta rīkiem.

Ņemiet vērā, ko MI rīki šai tēmai bieži piedāvā — un ko tas dara (viss pārbaudīts ar šo projektu):

- **`npm install -D vitest jsdom` bez versijām.** Uzinstalē Vitest 5 un jsdom 31. Uz Node 20 `npm test` krīt ar *Failed to start forks worker* (sk. 1. sadaļu);
- **Jest, `jest.fn()`, `@testing-library/jest-dom`, `toBeInTheDocument()`.** Tas ir cits testu rīks vai papildu pakotne ar iestatīšanu. Šonedēļ — tikai Vitest (`vi.fn()`) un parastie `expect` salīdzinājumi;
- **`globals: true`** iestatījumos un testi bez `import { describe, it, expect } from "vitest"`. Tad vajag mainīt arī `tsconfig`. Mēs importējam skaidri;
- **testi, kas nevar krist** — piemēram, tests bez `expect`, vai tests, kas pārbauda to pašu, ko aprēķina (`expect(validate(x)).toEqual(validate(x))`). Vitest tos rāda kā zaļus. Tāpēc 11. sadaļas 2. pārbaude: salauziet kodu un skatieties, vai tests to pamana;
- **mainīt kodu, lai tests iziet** — vai mainīt testu, lai tas iziet ar kļūdainu kodu. Vispirms noskaidrojiet, kurš no abiem kļūdās;
- **`getByTestId` un `data-testid` atribūti** visur. Testing Library dokumentācija iesaka vispirms `getByRole` — tā meklē lietotājs un ekrāna lasītājs;
- **testi ar `new Date()`** (bez `today` parametra). Šodien zaļi, rīt sarkani;
- **darbplūsma `week08-tests/.github/workflows/`**. GitHub to neredz (9. sadaļa).

---

## 13. Papildu uzdevumi (izvēles)

Ja pamata darbs pabeigts, izvēlieties vismaz vienu:

- **Type guard testi.** `src/guards.test.ts`: `isProject` pieņem pareizu objektu un noraida `null`, `[]`, `"p1"`, `progress: "40"` (teksts), nezināmu kategoriju, `status: "paused"`. Der `it.each` ar `%j` nosaukumā.
- **`ProjectList` tests.** `ProjectCard` satur `Link`, tāpēc `ProjectList` ar projektiem jāiesaiņo `<MemoryRouter>` (no `react-router`). Bez tā tests krīt: *Cannot destructure property 'basename' of 'React$1.useContext(...)' as it is null.* Pārbaudiet: filtrs `"done"` rāda tikai pabeigtā projekta virsrakstu (`getByRole("heading", { name: ... })`, un otram — `queryByRole(...)` ir `null`); stāvoklis `loading` rāda *Loading projects…* (`getByRole("status")`).
- **Testi tikai tad, kad mainās `week08-tests`.** Darbplūsmā pie `push:` pievienojiet `paths: ["week08-tests/**", ".github/workflows/week08-tests.yml"]` (GitHub Docs → *Workflow syntax* → `on.<push>.paths`). Pārbaudiet: commit, kas maina tikai `week07-react-data`, jaunu palaidienu nerada.

---

## 14. Darba iesniegšana

Gala versiju augšupielādējiet GitHub.

Iesniedziet:

- GitHub repozitorija saiti;
- pilnu projekta pirmkodu mapē `week08-tests`;
- `.github/workflows/week08-tests.yml` repozitorija saknē;
- Git izmaiņu vēsturi;
- aizpildītu `AI_USAGE.md`;
- aizpildītu `REFLECTION.md`.

Pirms iesniegšanas pārbaudiet, ka:

- `npm install` izpildās bez kļūdām;
- **`npm run lint`, `npm run build`, `npm test`** — visi bez kļūdām;
- GitHub **Actions** jaunākais palaidiens ir veiksmīgs;
- testos nav `any`, `@ts-ignore`, `@ts-expect-error`;
- kodā nav palicis izmēģinājumu salauztais kods;
- visas 7. nedēļas un 8 jaunās pārbaudes (11. sadaļa) ir izietas.
