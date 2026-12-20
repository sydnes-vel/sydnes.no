# AGENTS.md – sydnes.no

Instruksjoner for KI-agenter som bygger og vedlikeholder nettstedet til Sydnes vel.
Les hele filen før du gjør endringer. Hvis noe her er uklart eller i strid med en oppgave, spør i pull requesten i stedet for å gjette.

## 1. Om prosjektet

- **Eier:** Sydnes vel (tidligere Sydnes og Nøstet Velforening), org.nr. 994 444 816, Ivar Aasens gate 1, 5007 Bergen. Stiftet 1. februar 1980.
- **Formål (fra Brønnøysundregistrene):** «Velforeningens formål er å fremme medlemmenes felles interesse i området og virke for stedets sosiale og fysiske miljø, og beboernes trivsel og sikkerhet.»
- **Område:** Sydnes, Nøstet og Dokken i Bergen.
- **Hovedadresse:** https://www.sydnes.no (sydnes.no videresendes hit med en Redirect Rule i Cloudflare).
- **Repo:** `sydnes-vel/sydnes.no` på GitHub (offentlig).
- **Hosting:** Cloudflare Workers med statiske filer (Workers Static Assets), gratisplan. Workeren heter `sydnes-no` og bygges av Cloudflare fra GitHub. **Redigering:** Sveltia CMS på /admin/.
- **Plandokument:** Styret har et internt plandokument som ikke ligger i repoet, fordi det beskriver interne rutiner. Denne filen er fasit. Delene av planen som trengs i en fase (for eksempel startinnhold i fase 5), gis i oppgaven.
- **Brukere:** frivillige uten teknisk bakgrunn. Alt må være enkelt å forstå og enkelt å overta for nye frivillige.

## 2. Absolutte regler

1. **Aldri push direkte til `main`.** Lag en gren (`agent/<kort-beskrivelse>`), og åpne en pull request. Et menneske godkjenner og fletter. Du fletter aldri dine egne pull requests.
2. **Ingen hemmeligheter i repoet:** ingen passord, tokens, API-nøkler eller private nøkler. Trengs det en hemmelighet, beskriv i pull requesten hvilken GitHub-secret et menneske må legge inn.
3. **Ingen personopplysninger i repoet:** ingen medlemslister, telefonnumre eller private e-postadresser. Styret vises bare med rolle og navn, og bare når innholdet kommer fra CMS-et.
4. **Bare @sydnes.no-adresser.** Gmail-, Hotmail-, Outlook-, Yahoo- og andre gratisadresser skal aldri forekomme. Bygget skal feile hvis de finnes (se punkt 9).
5. **Ingen betalte tjenester, ingen betalingskort.** Bruk bare gratisplaner hos GitHub og Cloudflare. Foreslå aldri en tjeneste som krever betalingskort.
6. **Ingen sporing.** Ingen Google Analytics, Facebook-piksel, reklame eller informasjonskapsler for sporing. Tillatt: Cloudflare Web Analytics (uten informasjonskapsler), og innebygde elementer fra Google (Skjemaer, Kalender) bare når en oppgave ber om det.
7. **Ikke rør infrastruktur.** Du har ikke og skal ikke ha tilgang til DNS, Cloudflare-kontoen, Google Workspace eller Webhuset. Trengs det endringer der, beskriv dem som en sjekkliste i pull requesten.
8. **Behold gamle adresser.** `/hf-bygget.html` (3D-modellen av HF-bygget) skal vises direkte på nøyaktig denne adressen, uten videresending til `/hf-bygget`, og ikke endres uten at det er bedt om. Nye adresser for gammelt innhold får videresending i `_redirects`.
9. **Nye avhengigheter krever begrunnelse.** Hver ny npm-pakke skal begrunnes i pull requesten (hvorfor, alternativer, vedlikeholdsstatus). Velg standardplattformen der det går.
10. **Små pull requests.** Én fase eller én tydelig oppgave per pull request.
11. **Bruk bare agentens egen tilgangsnøkkel.** Jobb mot GitHub med den fine-grained tilgangsnøkkelen «KI-agent sydnes.no» (gitt som `GH_TOKEN`), aldri med en eiers personlige innlogging i `gh` eller git. Kjør `gh auth status` før du starter. Hvis den viser en annen innlogging enn nøkkelen, stopp og si fra.

## 3. Teknologi

Sjekk alltid gjeldende dokumentasjon før du skriver kode. Versjonene endrer seg.

- **Eleventy (11ty)**, nyeste stabile versjon, som statisk generator. Maler i Nunjucks eller WebC, innhold i Markdown med front matter (YAML).
- **Node.js LTS**, låst i `.nvmrc` og i `package.json` (`engines`). Sjekk i dokumentasjonen for Workers Builds hvordan Node-versjonen velges, og beskriv i pull requesten om et menneske må sette en miljøvariabel i Cloudflare.
- **Ingen frontend-rammeverk.** Semantisk HTML, CSS med egendefinerte egenskaper (custom properties), og litt vanilla JavaScript som progressiv forbedring. Alt skal fungere uten JavaScript, unntatt /admin/.
- **Pagefind** for søk, generert ved bygging.
- **Bilder:** `@11ty/eleventy-img` for responsive bilder (AVIF/WebP + fallback), med `width` og `height` satt.
- **Skrift:** systemfonter, eller selvhostede fonter. Ingen fonter fra Google Fonts eller andre CDN-er.
- **Sveltia CMS:** lastes fra `https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js` uten versjonsnummer, slik dokumentasjonen anbefaler. Følg https://sveltiacms.app/docs.
- **Cloudflare Workers Static Assets:** Cloudflare bygger med `npm run build` og publiserer med `npx wrangler deploy`. Lag `wrangler.jsonc` i roten av repoet med:
  - `name: "sydnes-no"` (må være likt navnet på Workeren i Cloudflare, ellers feiler byggingen)
  - `compatibility_date` satt til datoen filen lages
  - `assets.directory: "./_site"` og `assets.not_found_handling: "404-page"`
  - ingen `main`: nettstedet er rent statisk og trenger ikke Worker-kode
  - `preview_urls: true`, slik at hver pull request får en forhåndsvisning
  
  `wrangler` legges inn som `devDependency`. `_headers` og `_redirects` legges i `src/` og kopieres til `_site`. Følg https://developers.cloudflare.com/workers/static-assets/ og sjekk at begge filene støttes slik de brukes.

## 4. Mappestruktur

```
.
├── AGENTS.md
├── README.md                    # for mennesker: oppsett, drift, hvem som eier hva
├── .nvmrc
├── package.json
├── wrangler.jsonc               # Cloudflare Workers-oppsett
├── eleventy.config.js
├── .github/
│   ├── workflows/
│   │   ├── ci.yml               # kjører på hver pull request
│   │   └── backup.yml           # nattlig backup (fase 7)
│   ├── dependabot.yml
│   └── pull_request_template.md
├── scripts/                     # sjekker som kjøres i CI
└── src/
    ├── _data/
    │   ├── site.js              # URL, språk, standard metadata
    │   ├── innstillinger.yml    # redigeres i CMS: org.nr., adresse, e-post, lenker
    │   ├── styret.yml           # redigeres i CMS: rolle + navn
    │   └── taksonomi.yml        # kategorier og emneknagger (fasit)
    ├── _includes/               # layouter og komponenter
    ├── assets/                  # css, js, ikoner
    ├── media/uploads/           # bilder lastet opp via CMS
    ├── admin/
    │   ├── index.html
    │   └── config.yml
    ├── innhold/
    │   ├── nyheter/
    │   ├── arrangementer/
    │   ├── saker/
    │   ├── arkiv/
    │   └── sider/               # om-oss, bli-medlem, kontakt, personvern
    ├── hf-bygget.html           # + tilhørende filer, uendret
    ├── _headers
    ├── _redirects
    └── 404.njk
```

## 5. Innholdsmodell

Feltnavn i front matter er på norsk, uten æøå. Felt merket * er påkrevd i CMS-et.

### Nyhet (`src/innhold/nyheter/`)
`tittel`*, `dato`*, `ingress`*, `kategori`* (én), `emneknagger` (liste), `bilde` + `bilde_alt`* (alt-tekst er påkrevd når det er bilde), brødtekst*, `lenker` (liste med `tekst` + `url`), `utkast` (boolsk, standard `false`).

### Arrangement (`src/innhold/arrangementer/`)
`tittel`*, `start`* (dato og klokkeslett), `slutt`, `sted`*, `kategori`, `emneknagger`, `ingress`*, `bilde` + `bilde_alt`, beskrivelse, `pamelding_url`, `fast_arrangement` (tekst, f.eks. «Hvert år i januar»), `utkast`.

### Sak (`src/innhold/saker/`)
`tittel`*, `status`* (`pagaende` | `avsluttet`), `ingress`*, bakgrunn (brødtekst), `emneknagg`* (samler nyheter og arrangementer med samme emneknagg på sakens side), `frister` (liste med `dato` + `tekst`), `lenker`.

### Arkivdokument (`src/innhold/arkiv/`)
`tittel`*, `ar`*, `type`* (`vel-og-bra` | `horingsuttalelse` | `arsmote` | `annet`), `emneknagger`, `dokument_url`* (Google Disk, Issuu eller regjeringen.no), `beskrivelse`.

### Sider (`src/innhold/sider/`)
Om oss, Bli medlem, Kontakt, Personvern: `tittel`*, `ingress`, brødtekst. Opprettes som en «file collection» i Sveltia, slik at de ikke kan slettes ved et uhell.

### Styret og innstillinger
`src/_data/styret.yml` (liste: `rolle`, `navn`) og `src/_data/innstillinger.yml` (`org_nr`, `navn`, `tidligere_navn`, `adresse`, `epost`, `facebook_url`, `innmelding_url`, `grasrot_url`). Begge redigeres i CMS-et som «file collections».

### Taksonomi
`src/_data/taksonomi.yml` er fasit for kategorier og emneknagger, med `slug` og `navn`:

- **Kategorier:** Arrangement · Byutvikling og plan · Bomiljø · Kulturarv · Dugnad · Høring · Foreningen
- **Emneknagger, steder:** Sydnes · Nøstet · Dokken · Dokkeplassen · Sydnes Sjøbad · Johanneskirken
- **Emneknagger, saker:** Korttidsutleie · HF-bygget · Engenhuset · Brakkeskolen

`admin/config.yml` bruker `select`-felt med de samme verdiene. Lag `scripts/sjekk-taksonomi.js` som feiler i CI hvis config.yml og taksonomi.yml ikke stemmer overens, eller hvis innhold bruker en verdi som ikke finnes.

## 6. Sider og adresser

| Side | Adresse |
| --- | --- |
| Forside | `/` |
| Hva skjer | `/hva-skjer/` + `/hva-skjer/<slug>/` |
| Arrangementer | `/arrangementer/` + `/arrangementer/<år>/<slug>/` |
| Saker | `/saker/` + `/saker/<slug>/` |
| Arkiv | `/arkiv/` |
| Om oss | `/om-oss/` |
| Bli medlem | `/bli-medlem/` |
| Kontakt | `/kontakt/` |
| Personvern | `/personvern/` |
| HF-bygget 3D | `/hf-bygget.html` (uendret) |

- Slugs: små bokstaver, bindestrek, æ → ae, ø → o, å → a. Sett tilsvarende slug-innstillinger i Sveltia.
- **Filtrering** på Hva skjer og Arkiv: lag statiske sider per kategori og emneknagg (f.eks. `/hva-skjer/emne/korttidsutleie/`), slik at alt fungerer uten JavaScript. Legg deretter på et JavaScript-filter som leser en JSON-indeks laget ved bygging og oppdaterer URL-parametre (`?kategori=…&emne=…&ar=…`), slik at filtrerte visninger kan deles som lenker.
- **Arrangementer:** kommende øverst (sortert stigende), så tidligere (synkende). «Kommende» avgjøres ved bygging i tidssone Europe/Oslo. Sett opp en daglig ny bygging (en deploy hook på Workeren, kalt fra en planlagt GitHub Action med hook-adressen lagret som GitHub-secret) slik at listen holder seg oppdatert.
- **Datoformat:** «17. desember 2026», klokkeslett «18:00».

## 7. Krav fra Google for Nonprofits (må være oppfylt før lansering)

- Hovedmenyen har punktet **Om oss**, synlig på alle sider.
- /om-oss/ har disse delene med egne overskrifter: Visjon · Mål og målsettinger · Hva vi gjør (programmer og tjenester) · Arrangementer · Styret · Organisasjonsopplysninger · Historie.
- **Bunnteksten på alle sider** viser som vanlig tekst i HTML-en (ikke satt inn med JavaScript): «Sydnes vel (tidligere Sydnes og Nøstet Velforening) · Org.nr. 994 444 816 · post@sydnes.no».
- Ingen e-postadresser utenom @sydnes.no noe sted i `_site`.
- Innmelding skjer via Google Skjemaer (lenke fra `innstillinger.yml`), som en tydelig knapp på /bli-medlem/.

## 8. Kvalitet

- **Universell utforming, WCAG 2.1 AA:** `lang="nb"`, lenke for å hoppe til innholdet, synlig fokus, riktig overskriftsstruktur, kontrast minst 4,5:1, alt-tekst på alle bilder, skjemaer og filtre som kan brukes med tastatur og skjermleser.
- **Mobil først.** Test i 360 px bredde og på PC.
- **Ytelse:** ingen JavaScript på sider som ikke trenger det, lazy loading av bilder, ingen eksterne skript utenom Sveltia på /admin/.
- **Metadata:** unik `<title>` og `description`, kanonisk URL på https://www.sydnes.no, Open Graph-bilde og -tekst for deling på Facebook, `sitemap.xml`, `robots.txt` (som ikke indekserer /admin/).
- **Sikkerhetsheadere i `_headers`:** Content-Security-Policy (bruk Sveltias CSP-bygger for /admin/: https://sveltiacms.app/docs/security; streng policy for resten), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` uten unødvendige tillatelser, `frame-ancestors 'self'`.

## 9. Automatiske sjekker (CI)

`.github/workflows/ci.yml` kjører på hver pull request:

1. `npm ci` og `npm run build`.
2. HTML-validering av `_site` (f.eks. `html-validate`).
3. Sjekk av interne lenker.
4. `scripts/sjekk-epost.js`: feiler hvis `_site` inneholder e-postadresser som ikke slutter på `@sydnes.no`.
5. `scripts/sjekk-taksonomi.js` (se punkt 5).
6. Sjekk at `_site/hf-bygget.html` finnes.

`.github/dependabot.yml`: månedlige oppdateringer for `npm` og `github-actions`.

## 10. Sveltia CMS

- `src/admin/index.html`: minimal side med skript-taggen fra punkt 3, uten stilark og uten `type="module"`.
- `src/admin/config.yml`:
  - `backend`: `github`, repo i organisasjonen, `branch: main`.
  - `media_folder: src/media/uploads`, `public_folder: /media/uploads`. Slå på bildeoptimalisering til WebP, og sett `max_file_size` til ca. 5 MB.
  - Publisering: start med den enkle arbeidsflyten (direkte til `main`). Redaktører kan lagre som utkast med feltet `utkast`.
  - Innlogging for redaktører uten GitHub-konto: Sveltia CMS Additions (https://sveltiacms.app/docs/additions). Agenten skriver konfigurasjonen. Et menneske oppretter GitHub-appen og Cloudflare Worker-en etter en sjekkliste i pull requesten.
  - Norske etiketter og hjelpetekster på alle felt. Sjekk i dokumentasjonen om grensesnittet kan settes til norsk. Hvis ikke, bruk engelsk grensesnitt med norske feltnavn.
- Unngå å kreve pull request på `main` på en måte som stopper lagring fra CMS-et. Beskyttelse mot sletting og «force push» settes av et menneske.

## 11. Backup (fase 7)

Lag `.github/workflows/backup.yml` som kjører hver natt og lagrer en komplett kopi av repoet utenfor GitHub. Foretrukket mål: mappen «90 Backup nettsted» i foreningens delte disk i Google Workspace. Alternativt: en speiling til Codeberg. Beskriv i pull requesten hvilke secrets og tilganger et menneske må sette opp, og hvordan gjenoppretting testes.

## 12. Arbeidsflyt for hver oppgave

1. Les plandokumentet og denne filen. Les relevant dokumentasjon for verktøyene.
2. Lag en gren `agent/<oppgave>`.
3. Gjør endringen i små, forståelige commits med norske commit-meldinger.
4. Kjør bygget og sjekkene lokalt.
5. Åpne en pull request med malen: *Hva*, *Hvorfor*, *Slik er det testet*, *Skjermbilder* (mobil og PC), *Manuelle steg for mennesker* (DNS, secrets, Cloudflare-innstillinger), *Sjekkliste* (punkt 7 og 8).
6. Lim inn lenken til forhåndsvisningen fra Cloudflare når den er klar.
7. Vent på godkjenning. Rett opp etter tilbakemelding i samme gren.

## 13. Faser

1. Grunnmur: struktur, Eleventy, layout, design, `_headers`, README, CI.
2. Sveltia: innholdstyper, taksonomi, Additions-oppsett.
3. Sidene Google krever: Om oss, Kontakt, Bli medlem, Personvern. Flytt `hf-bygget.html` uendret.
4. Hva skjer, Arrangementer, Saker, Arkiv med filtre og søk.
5. Startinnhold fra plandokumentet. Alt med plassholdere i klammer får `utkast: true` og markeres med `TODO` i pull requesten.
6. Kvalitet: universell utforming, ytelse, metadata.
7. Drift: Dependabot, backup, daglig ny bygging, brukerveiledning for redaktører (`/admin/`-hjelp eller egen side i README).

## 14. Ferdig betyr

- Bygget og alle sjekker er grønne.
- Sjekklisten i punkt 7 er oppfylt.
- Siden fungerer uten JavaScript (unntatt /admin/) og med tastatur.
- En redaktør uten teknisk bakgrunn kan legge inn en nyhet, et arrangement og et arkivdokument i CMS-et uten hjelp.
- README forklarer drift og eierskap for neste frivillige.
