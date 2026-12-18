# sydnes.no

Nettstedet til Sydnes vel, velforeningen for Sydnes, Nøstet og Dokken i Bergen: https://www.sydnes.no

Denne filen er for frivillige som skal drifte eller videreutvikle nettstedet. Instruksjoner for KI-agenter står i [AGENTS.md](AGENTS.md).

## Slik henger det sammen

1. Alt innhold og all kode ligger i dette repoet på GitHub (`sydnes-vel/sydnes.no`).
2. Når noe endres på grenen `main`, bygger Cloudflare nettstedet med `npm run build` og publiserer mappen `_site/` til Workeren `sydnes-no`. Det tar et par minutter.
3. En pull request får en egen forhåndsvisning på en `workers.dev`-adresse. Cloudflare legger lenken i en kommentar på pull requesten.
4. Redaktører skal endre innhold i Sveltia CMS på https://www.sydnes.no/admin/ (settes opp i fase 2). Endringene lagres direkte på `main`.

Nettstedet er statisk HTML og CSS laget med [Eleventy](https://www.11ty.dev/). Det bruker bare gratisplaner hos GitHub og Cloudflare, og har ingen sporing.

## Hvem eier hva

| Hva | Hvor | Hvem har tilgang |
| --- | --- | --- |
| Kode og innhold | GitHub, organisasjonen `sydnes-vel` | TODO: hvilke roller i styret |
| Publisering (Workeren `sydnes-no`) og videresending fra sydnes.no til www.sydnes.no | Cloudflare | TODO: hvilke roller i styret |
| E-post (post@sydnes.no) | Google Workspace | TODO: hvilke roller i styret |
| Domenet sydnes.no | Webhuset | TODO: hvilke roller i styret |

Skriv bare roller her, ikke navn, telefonnumre eller private e-postadresser. Minst to personer i styret bør ha tilgang til hver tjeneste.

## Kom i gang på egen maskin

Du trenger [Node.js](https://nodejs.org/) i versjonen som står i `.nvmrc` (24) og [Git](https://git-scm.com/).

```sh
git clone https://github.com/sydnes-vel/sydnes.no.git
cd sydnes.no
nvm use          # bytter til riktig Node-versjon hvis du bruker nvm
npm ci           # installerer avhengighetene
npm start        # starter nettstedet på http://localhost:8080 og oppdaterer ved endringer
```

Andre kommandoer:

| Kommando | Hva den gjør |
| --- | --- |
| `npm run build` | Bygger nettstedet til mappen `_site/` |
| `npm run sjekk` | Kjører alle sjekkene (krever at du har bygget først) |
| `npm run forhandsvis` | Bygger og viser nettstedet slik Cloudflare gjør det, med headere og videresendinger fra `_headers` og `_redirects`, på http://localhost:8787 |

## Mapper og filer

| Hva | Hvor |
| --- | --- |
| Sidemaler, topptekst og bunntekst | `src/_includes/` |
| Forsiden og 404-siden | `src/index.njk`, `src/404.njk` |
| Stilark | `src/assets/css/stil.css` |
| Navn, org.nr., adresse og e-post | `src/_data/innstillinger.yml` |
| Adresse, språk og hovedmeny | `src/_data/site.js` |
| Kategorier og emneknagger (fasit) | `src/_data/taksonomi.yml` |
| Innhold fra CMS-et | `src/innhold/` |
| Sikkerhetsheadere | `src/_headers` |
| Videresendinger fra gamle adresser | `src/_redirects` |
| Oppsett for Cloudflare | `wrangler.jsonc` |
| Oppsett for Eleventy | `eleventy.config.js` |
| Sjekkene som kjøres i CI | `scripts/` og `.github/workflows/ci.yml` |

Bunnteksten på alle sider skal vise «Sydnes vel (tidligere Sydnes og Nøstet Velforening) · Org.nr. 994 444 816 · post@sydnes.no». Det er et krav fra Google for Nonprofits. Teksten bygges fra `innstillinger.yml`.

## Automatiske sjekker

Hver pull request og hver endring på `main` bygges og sjekkes på GitHub (fanen «Actions»):

1. Bygget går gjennom (`npm ci` og `npm run build`).
2. HTML-en er gyldig (`html-validate`, oppsett i `.htmlvalidate.json`).
3. Ingen interne lenker er ødelagte (`scripts/sjekk-lenker.js`).
4. Ingen e-postadresser utenom @sydnes.no (`scripts/sjekk-epost.js`).
5. Kategorier og emneknagger stemmer med `taksonomi.yml` (`scripts/sjekk-taksonomi.js`).
6. `/hf-bygget.html` finnes (`scripts/sjekk-hf-bygget.js`). Gir bare en advarsel til filen er flyttet inn.

Feiler en sjekk, får du et rødt kryss. Klikk på det for å se hvilken fil og linje som er feil.

## Oppsett i Cloudflare

Workeren `sydnes-no` er koblet til dette repoet med Workers Builds:

- Produksjonsgren: `main`
- Byggekommando: `npm run build`
- Publiseringskommando: `npx wrangler deploy`
- Forhåndsvisning for andre grener: på (standardkommandoen)
- Node-versjonen hentes fra `.nvmrc`.

Navnet i `wrangler.jsonc` må være likt navnet på Workeren i Cloudflare, ellers feiler byggingen.

## Regler

- Ingen endringer direkte på `main` utenom fra CMS-et. Lag en gren og en pull request, og la en annen person godkjenne.
- Ingen passord, nøkler eller personopplysninger i repoet. Repoet er offentlig.
- Ingen betalte tjenester og ingen sporing.

Se [AGENTS.md](AGENTS.md) for alle reglene.
