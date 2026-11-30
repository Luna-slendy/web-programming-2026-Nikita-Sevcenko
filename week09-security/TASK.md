# 9. nedēļas praktiskais uzdevums — CampusFlow: drošības audits

## Mērķis

Pārbaudīt CampusFlow tā, kā to darītu uzbrucējs, un aizvērt atrastos caurumus:

| Kas | Līdz šim (`week08-tests`) | Tagad (`week09-security`) |
|---|---|---|
| Lietotāja teksts lapā | React to ekranē, bet neviens to nav pārbaudījis | pārbaudīts ar rokām **un** ar testu |
| Apraksta formatējums | nav | `**treknraksts**` un jaunas rindas — **bez** `dangerouslySetInnerHTML` |
| Ko pārlūks drīkst ielādēt | jebko | **Content Security Policy** (CSP) galvene |
| Atkarību ievainojamības | neviens neskatās | `npm audit` lokāli un GitHub Actions |
| Pieteikšanās tokens, CSRF | — | jūsu pamatots lēmums `SECURITY.md` |

Lietotājam lapa izskatās tāpat kā 8. nedēļā, plus formatēti apraksti.

Mācīšanās un praktiskā darba laikā ir atļauts izmantot:

- oficiālo dokumentāciju ([React — dangerouslySetInnerHTML](https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html), [MDN — Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP), [npm audit](https://docs.npmjs.com/cli/commands/npm-audit), [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/));
- meklētājprogrammas;
- pamācības;
- mākslīgā intelekta rīkus.

Individuālā refleksija jāizpilda **patstāvīgi, neizmantojot mākslīgā intelekta rīkus**.

**Svarīgi:** visus uzbrukumus šajā uzdevumā veicat **tikai savā lapā savā datorā**. Tos pašus mēģinājumus pret svešu lapu bez īpašnieka atļaujas Latvijā vērtē kā nesankcionētu piekļuvi informācijas sistēmai.

---

## 0. Pirms sākat

Ja 8. nedēļas uzdevums (`week08-tests`) vēl nav pabeigts — **vispirms pabeidziet to** (vismaz līdz `npm test` iziet). Šis uzdevums balstās uz tā rezultātu.

---

## 1. Jaunā mape `week09-security`

1. Repozitorija saknē nokopējiet mapi `week08-tests` un nosauciet kopiju `week09-security`.
2. Kopijā **izdzēsiet** mapes `node_modules` un `dist` (ja tās ir).
3. `package.json` laukā `"name"` ierakstiet `"week09-security"`.
4. `src/App.tsx` atslēgu nomainiet uz `campusflow.week09.localProjects`.
5. Mapē `week09-security` palaidiet:

```bash
npm install
npm run lint
npm run build
npm test
```

Visām trim pārbaudēm jāiziet tāpat kā 8. nedēļā.

6. Repozitorija saknē `.github/workflows/` ielieciet `week09-security.yml` no šīs paketes (tas ir `week08-tests.yml` ar jaunās mapes nosaukumu).

---

## 2. Git kontrolpunkti

### Obligātie minimālie kontrolpunkti

1. `Create week09-security from week08-tests`
2. `Add safe rich text for project descriptions`
3. `Test that user HTML is shown as text`
4. `Add Content Security Policy to preview`
5. `Audit dependencies locally and in CI`
6. `Write SECURITY.md`

Commit ziņojumiem nav obligāti precīzi jāsakrīt ar šiem piemēriem, taču katram kontrolpunktam jāatspoguļo būtisks paveiktā darba posms.

Nav pieļaujams viss darbs vienā noslēguma commit. **Ievainojamo kodu (3.2. sadaļa) necommitojiet.**

---

## 3. A daļa — XSS: kas notiek ar lietotāja tekstu

**XSS** (*cross-site scripting*) — uzbrucējs panāk, ka **jūsu** lapā izpildās **viņa** JavaScript. Tad tas dara visu, ko drīkst jūsu lapa: lasa `localStorage`, sūta pieprasījumus lietotāja vārdā, maina saturu.

### 3.1. Pārbaudiet, ko dara React

1. `npm run dev`, atveriet formu jauna projekta pievienošanai.
2. Laukā **Description** ierakstiet:

```html
Hello <img src="x" onerror="alert('XSS')"> world
```

3. Pievienojiet projektu, atveriet tā lapu (`/projects/...`), pārlādējiet lapu.

Pierakstiet: ko redzat lapā? Vai parādījās `alert`? Atveriet DevTools → **Elements** un atrodiet aprakstu: vai tur ir `<img>` elements vai teksts?

### 3.2. „Pasūtītājs grib formatējumu” — nepareizais ceļš

Pasūtītājs vēlas, lai aprakstā varētu rakstīt treknrakstu. Ātrākais (un MI bieži ieteiktais) risinājums ir ļaut HTML:

`src/pages/ProjectDetailsPage.tsx` rindu

```tsx
<p className="m-0 max-w-[650px] text-base text-muted">{project.description}</p>
```

uz laiku nomainiet ar:

```tsx
<p className="m-0 max-w-[650px] text-base text-muted" dangerouslySetInnerHTML={{ __html: project.description }} />
```

Pārlādējiet tā paša projekta lapu. Pierakstiet: kas notika tagad? Kas notiek, ja pārlādējat lapu vēlreiz — un kāpēc (kur glabājas apraksts)?

Izmēģiniet vēl divus aprakstus un pierakstiet, kurš izpildās un kurš nē:

```html
<script>alert('script')</script>
```

```html
<b>Bold</b> and <i>italic</i>
```

**Atjaunojiet** oriģinālo rindu (`{project.description}`). Šo izmaiņu **necommitojiet**.

Nosaukums `dangerously…` nav nejaušs: React apzināti liek uzrakstīt garu, neērtu vārdu, lai šī vieta kodā būtu redzama.

### 3.3. Pareizais ceļš: pašu formatētājs

Mēs neļausim HTML vispār. Atļausim divas lietas — `**treknraksts**` un jaunu rindu — un no tām **paši** uztaisīsim React elementus. Viss pārējais paliek teksts, ko React ekranē.

`src/richText.tsx`:

```tsx
import type { ReactNode } from "react";

// Atbalsta TIKAI **treknrakstu** un jaunas rindas. Nekāda HTML.
// Teksts paliek teksts — React to ekranē, tāpēc <img onerror=...> parādās kā burti.
export function renderRichText(text: string): ReactNode[] {
  return text.split("\n").map((line, lineIndex) => (
    <span key={lineIndex}>
      {lineIndex > 0 && <br />}
      {line.split("**").map((part, partIndex) =>
        // Nepāra daļas ir starp ** un **.
        partIndex % 2 === 1 ? <strong key={partIndex}>{part}</strong> : part,
      )}
    </span>
  ));
}
```

`ProjectDetailsPage.tsx`:

```tsx
<p className="m-0 max-w-[650px] text-base text-muted">{renderRichText(project.description)}</p>
```

Izmēģiniet pārlūkā: `This is **important**` un atkal 3.1. sadaļas `<img ...>` tekstu.

Formā **Description** ir `<input>` — jaunu rindu tajā ierakstīt nevar. Ja vēlaties (neobligāti), nomainiet to uz `<textarea>`.

### 3.4. Tests, kas sargā

`src/richText.test.tsx` — vismaz **četri** testi:

```tsx
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderRichText } from "./richText.tsx";

afterEach(cleanup);

describe("renderRichText", () => {
  it("shows HTML from the user as text, not as elements", () => {
    const { container } = render(<p>{renderRichText('<img src="x" onerror="alert(1)">')}</p>);
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toBe('<img src="x" onerror="alert(1)">');
  });

  it("makes **text** bold", () => {
    const { container } = render(<p>{renderRichText("a **b** c")}</p>);
    expect(container.querySelector("strong")?.textContent).toBe("b");
  });
});
```

Pievienojiet pats: jauna rinda → `<br>`; teksts bez `**` paliek nemainīts; nepāra `**` (piem., `"a **b"`) — pierakstiet testā, ko jūsu funkcija dara, un vai tas ir pieņemami.

Pārbaudiet testu: uz brīdi `renderRichText` iekšā ielieciet `dangerouslySetInnerHTML` (vai jebkā citādi salauziet ekranēšanu) — pirmajam testam jākļūst sarkanam.

---

## 4. B daļa — Content Security Policy

XSS labojums ir pirmā aizsardzība. **CSP** ir otrā: galvene, ar kuru serveris pasaka pārlūkam, **no kurienes** lapa drīkst ielādēt skriptus, stilus, attēlus un uz kurieni drīkst sūtīt pieprasījumus. Ja kaut kur tomēr paliek XSS caurums, pārlūks atsakās izpildīt svešo skriptu.

### 4.1. CSP `vite preview` serverim

CSP ir **servera atbildes galvene**. Izstrādes serveris (`npm run dev`) lapā ievieto savus skriptus un stilus, tāpēc stingru CSP pārbaudām uz **gatavās** lapas: `npm run build` + `npm run preview`.

`vite.config.ts` papildiniet:

```ts
const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self' https://api.open-meteo.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: {
    headers: { "Content-Security-Policy": csp },
  },
  test: {
    environment: "jsdom",
  },
});
```

Palaidiet:

```bash
npm run build
npm run preview
```

Atveriet lapu, DevTools → **Console** un **Network**. Pārbaudiet:

1. Lapā nav CSP kļūdu konsolē, un visas lapas (Dashboard, Projects, projekta lapa, Deadlines) strādā.
2. Laikapstākļu kartīte ielādējas.
3. **Network** → pirmais pieprasījums (dokuments) → **Response Headers**: vai `Content-Security-Policy` ir tur?

Ko katra rinda nozīmē — sameklējiet MDN un īsi ierakstiet `SECURITY.md` (7. sadaļa).

### 4.2. Izmēģiniet, ko CSP aptur

Katru izmēģinājumu pēc tam **atjaunojiet**. Pēc katras izmaiņas — `npm run build` un `npm run preview` no jauna.

1. Uz brīdi atgrieziet 3.2. sadaļas `dangerouslySetInnerHTML` un atveriet projektu ar `<img ... onerror=...>` aprakstu. Vai `alert` parādās? Ko saka **Console**?
2. No `connect-src` izņemiet `https://api.open-meteo.com`. Ko rāda laikapstākļu kartīte? Ko saka **Console**?
3. Palaidiet `npm run dev` (nevis `preview`). Vai CSP galvene ir dokumenta atbildē? Kāpēc tas ir svarīgi, ja jūs izstrādes laikā pārbaudāt tikai ar `dev`?

---

## 5. C daļa — atkarību audits

Jūsu lapā ir simtiem svešu pakotņu (`node_modules`). Ja kādā no tām atrasta ievainojamība, tā ir arī jūsu lapā.

### 5.1. Lokāli

```bash
npm audit
```

Pierakstiet: cik ievainojamību, kāda smaguma pakāpe (*low / moderate / high / critical*), kurās pakotnēs. Vai tās ir `dependencies` (nonāk lapā) vai `devDependencies` (tikai izstrādei)? Palīdz `npm ls <pakotne>` — tas parāda, **kas** šo pakotni ievilka.

### 5.2. Izmēģinājums ar vecu pakotni

```bash
npm install lodash@4.17.20
npm audit
```

Pierakstiet, ko rāda audits par `lodash`: kāda smaguma pakāpe, kāda ievainojamība, ar kuru versiju tā labota. Tad:

```bash
npm uninstall lodash
npm audit
```

### 5.3. GitHub Actions

`week09-security.yml` pēc soļa `Install packages` pievienojiet:

```yaml
      - name: Audit dependencies
        run: npm audit --audit-level=high
```

`--audit-level=high` — solis krīt tikai tad, ja atrasta **high** vai **critical** ievainojamība. Kāpēc ne `low`? Atbildi ierakstiet `SECURITY.md`.

Commit + push → **Actions**: palaidienam jābūt veiksmīgam.

---

## 6. D daļa — kur glabāt pieteikšanās tokenu un kas ir CSRF

CampusFlow vēl nav servera un pieteikšanās. Kad būs, jāizlemj, kur pārlūkā glabāt pieteikšanās pierādījumu (tokenu). Šī daļa ir **pētījums un lēmums**, nevis kods.

Divi varianti:

| | `localStorage` | sīkfails ar `HttpOnly; Secure; SameSite` |
|---|---|---|
| Kas to var nolasīt | jebkurš skripts jūsu lapā | JavaScript **nevar** (`document.cookie` to nerāda); pārlūks to sūta serverim pats |
| Kā nonāk līdz serverim | jūsu kods pats pieliek galvenei | pārlūks automātiski pievieno katram pieprasījumam uz šo vietni |
| Galvenais risks | XSS → tokens nozagts | **CSRF** — sveša lapa liek pārlūkam nosūtīt pieprasījumu ar jūsu sīkfailu |

Izmēģinājums ar 3.2. sadaļas ievainojamo kodu (`npm run dev`, **bez** CSP): projekta aprakstā ierakstiet

```html
<img src="x" onerror="alert(localStorage.getItem('campusflow.week09.localProjects'))">
```

Ko parāda `alert`? Iedomājieties, ka tur glabātos pieteikšanās tokens. **Atjaunojiet kodu.**

Izpētiet (OWASP *Cross-Site Request Forgery Prevention Cheat Sheet*, MDN *Set-Cookie* → `SameSite`) un atbildiet `SECURITY.md`:

1. Kas ir CSRF? Viens piemērs ar saviem vārdiem.
2. Ko dara `SameSite=Lax` un `SameSite=Strict`?
3. Kur **jūs** glabātu CampusFlow pieteikšanās tokenu un kāpēc? Kādu otru aizsardzību jūs pieliktu klāt?

---

## 7. `SECURITY.md`

Mapes `week09-security` saknē izveidojiet `SECURITY.md` ar četrām sadaļām:

1. **Audita tabula** — vismaz 5 rindas:

| Apdraudējums | Kur CampusFlow | Kas to aptur | Pārbaudīts ar |
|---|---|---|---|
| XSS caur projekta aprakstu | `ProjectDetailsPage.tsx`, `localStorage` | React ekranēšana, `renderRichText`, CSP | `richText.test.tsx`, 3.1., 4.2. izmēģinājums |
| … | … | … | … |

2. **CSP** — katra direktīva vienā rindā: ko tā atļauj vai aizliedz.
3. **Atkarības** — ko atrada `npm audit`, ko darījāt, kāpēc `--audit-level=high`.
4. **Tokens un CSRF** — 6. sadaļas atbildes.

---

## 8. Noteikumi

Paliek spēkā iepriekšējo nedēļu noteikumi — **aizliegts**:

- `any`, `// @ts-ignore`, `// @ts-expect-error` — arī testos;
- `as` API datiem, `localStorage` datiem un adreses parametriem;
- izslēgt `strict` vai citus `tsconfig` iestatījumus;
- `useEffect` ārpus `useFetch.ts` un `Layout.tsx`.

Šonedēļ:

- gala kodā **nav** `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`;
- CSP **nav** `'unsafe-inline'` un `'unsafe-eval'`.

---

## 9. Pārbaude

8. nedēļas pārbaudes jāiztur arī tagad.

Jaunas pārbaudes:

1. `npm run lint`, `npm run build`, `npm test` — bez kļūdām; `richText.test.tsx` ir vismaz 4 testi.
2. Projekts ar aprakstu `<img src="x" onerror="alert('XSS')">` → lapā redzams **teksts**, `alert` nav.
3. Apraksts `This is **important**` → „important” ir treknrakstā.
4. Meklēšana projektā (`dangerouslySetInnerHTML`, `innerHTML`, `eval`) — nekas netiek atrasts mapē `src`.
5. `npm run preview` → dokumenta atbildē ir `Content-Security-Policy`; konsolē nav CSP kļūdu; laikapstākļi ielādējas.
6. GitHub **Actions**: jaunākais palaidiens veiksmīgs, ir solis `Audit dependencies`.
7. `SECURITY.md` ir visas četras sadaļas.

---

## 10. Mākslīgā intelekta izmantošana

Mācīšanās un praktiskā darba laikā mākslīgā intelekta izmantošana ir atļauta.

Aizpildiet `AI_USAGE.md` pirms darba iesniegšanas.

Ņemiet vērā, ko MI rīki šai tēmai bieži piedāvā:

- **`dangerouslySetInnerHTML` formatējumam** — tieši 3.2. sadaļas caurums;
- **„sanitizē ar regex”** (piem., izdzēst `<script>`) — 3.2. sadaļā redzējāt, ka uzbrukumam `<script>` nemaz nav vajadzīgs. Ja reiz tiešām vajag HTML, izmanto pārbaudītu bibliotēku (piem., DOMPurify), nevis pašu regex;
- **CSP ar `'unsafe-inline'`**, lai „pazustu kļūdas” — tas atslēdz tieši to aizsardzību, kuras dēļ CSP liek;
- **CSP `<meta>` tagā `index.html`** — tad tā darbojas arī `npm run dev`, kur Vite pats lieto iebūvētus skriptus un stilus; izmēģiniet, ja vēlaties, un pierakstiet, kas notiek;
- **`npm audit fix --force`** — var uzinstalēt jaunu **galveno** versiju, kas salauž lapu. Vienmēr pēc tam `lint`, `build`, `test`.

---

## 11. Papildu uzdevumi (izvēles)

- **Saites pieļaušana.** Atļaujiet aprakstā `[teksts](https://...)` → `<a>`. Pieņemiet tikai adreses, kas sākas ar `https://` (pārbaudiet ar `new URL()` un `protocol`), pievienojiet `rel="noopener noreferrer"`. Tests: `[x](javascript:alert(1))` **nekļūst** par saiti.
- **CSP pārkāpumu ziņojumi.** Izlasiet MDN par `Content-Security-Policy-Report-Only`. Kad to izmanto pirms īstās CSP ieviešanas?
- **Drošības galvenes.** Sameklējiet MDN `X-Content-Type-Options: nosniff` un `Referrer-Policy`. Pievienojiet tās `preview.headers` un paskaidrojiet `SECURITY.md`.

---

## 12. Darba iesniegšana

Gala versiju augšupielādējiet GitHub.

Iesniedziet:

- GitHub repozitorija saiti;
- pilnu projekta pirmkodu mapē `week09-security`;
- `.github/workflows/week09-security.yml` repozitorija saknē;
- `SECURITY.md`;
- Git izmaiņu vēsturi;
- aizpildītu `AI_USAGE.md`;
- aizpildītu `REFLECTION.md`.
