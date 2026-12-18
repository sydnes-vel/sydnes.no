// Sjekk: Alle interne lenker i det ferdige nettstedet (_site/) skal peke til
// noe som finnes: en side, en fil, en videresending i _redirects, eller et
// anker (id="…") på siden det lenkes til (AGENTS.md punkt 9).
// Eksterne lenker sjekkes ikke.
// Kjøres med «npm run sjekk:lenker» etter «npm run build».

import fs from "node:fs";
import path from "node:path";
import { SITE, finnFiler, krevBygg, relativ } from "./felles.js";

// Lenker til disse vertene regnes som interne (f.eks. kanonisk adresse).
const EGNE_VERTER = new Set(["www.sydnes.no", "sydnes.no"]);
const BASE = "https://www.sydnes.no";

// Attributter som inneholder adresser.
const ATTRIBUTT = /\s(href|src|srcset|poster|action|data)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi;

krevBygg();

/** Fjerner skript, stiler og kommentarer, slik at bare ekte HTML-attributter leses. */
function fjernIkkeHtml(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "");
}

function avkodEntiteter(verdi) {
  return verdi
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;/g, "'");
}

/** Finner filen i _site/ som en adresse (sti) peker til, slik Cloudflare gjør det. */
function finnFil(sti) {
  const kandidater = sti.endsWith("/")
    ? [`${sti}index.html`]
    : [sti, `${sti}.html`, `${sti}/index.html`];
  for (const kandidat of kandidater) {
    const fil = path.join(SITE, kandidat);
    if (fil.startsWith(SITE) && fs.existsSync(fil) && fs.statSync(fil).isFile()) return fil;
  }
  return null;
}

/** Henter kildeadressene for faste videresendinger i _site/_redirects. */
function lesVideresendinger() {
  const fil = path.join(SITE, "_redirects");
  if (!fs.existsSync(fil)) return new Set();
  return new Set(
    fs
      .readFileSync(fil, "utf8")
      .split("\n")
      .map((linje) => linje.trim())
      .filter((linje) => linje && !linje.startsWith("#"))
      .map((linje) => linje.split(/\s+/)[0])
      .filter((kilde) => !kilde.includes("*") && !kilde.includes(":")),
  );
}

const idCache = new Map();
/** Alle id-er i en HTML-fil. */
function idEr(fil) {
  if (!idCache.has(fil)) {
    const html = fjernIkkeHtml(fs.readFileSync(fil, "utf8"));
    const ider = new Set();
    for (const treff of html.matchAll(/\s(?:id|name)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) {
      ider.add(treff[1] ?? treff[2] ?? treff[3]);
    }
    idCache.set(fil, ider);
  }
  return idCache.get(fil);
}

/** Adressen en fil i _site/ blir servert på, f.eks. _site/om-oss/index.html → /om-oss/. */
function adresseFor(fil) {
  const sti = "/" + path.relative(SITE, fil).split(path.sep).join("/");
  return sti.endsWith("/index.html") ? sti.slice(0, -"index.html".length) : sti;
}

const videresendinger = lesVideresendinger();
const sider = finnFiler(SITE, (fil) => fil.endsWith(".html"));
const feil = [];
let antallLenker = 0;

for (const side of sider) {
  const sideAdresse = new URL(adresseFor(side), BASE);
  const html = fjernIkkeHtml(fs.readFileSync(side, "utf8"));

  for (const treff of html.matchAll(ATTRIBUTT)) {
    const attributt = treff[1].toLowerCase();
    let verdier = [avkodEntiteter((treff[2] ?? treff[3] ?? treff[4]).trim())];
    if (attributt === "srcset") {
      verdier = verdier[0].split(",").map((del) => del.trim().split(/\s+/)[0]);
    }

    for (const verdi of verdier) {
      if (!verdi || /^(mailto|tel|sms|javascript|data|blob):/i.test(verdi)) continue;

      let adresse;
      try {
        adresse = new URL(verdi, sideAdresse);
      } catch {
        feil.push(`${relativ(side)}: ugyldig adresse «${verdi}»`);
        continue;
      }
      if (!/^https?:$/.test(adresse.protocol) || !EGNE_VERTER.has(adresse.hostname)) continue;

      antallLenker++;
      let sti;
      try {
        sti = decodeURIComponent(adresse.pathname);
      } catch {
        feil.push(`${relativ(side)}: ugyldig adresse «${verdi}»`);
        continue;
      }

      if (videresendinger.has(sti)) continue;

      const mal = finnFil(sti);
      if (!mal) {
        feil.push(`${relativ(side)}: «${verdi}» peker til en side eller fil som ikke finnes`);
        continue;
      }

      const anker = decodeURIComponent(adresse.hash.slice(1));
      if (anker && mal.endsWith(".html") && !idEr(mal).has(anker)) {
        feil.push(`${relativ(side)}: «${verdi}» peker til ankeret #${anker}, som ikke finnes på ${relativ(mal)}`);
      }
    }
  }
}

if (feil.length > 0) {
  console.error(feil.join("\n"));
  console.error(`\nFeil: ${feil.length} ødelagt(e) intern(e) lenke(r).`);
  process.exit(1);
}

console.log(`OK: ${antallLenker} interne lenker på ${sider.length} sider, ingen ødelagte.`);
