// Sjekk: Det ferdige nettstedet (_site/) skal bare inneholde e-postadresser
// som slutter på @sydnes.no (AGENTS.md punkt 2.4 og 7).
// Kjøres med «npm run sjekk:epost» etter «npm run build».

import fs from "node:fs";
import path from "node:path";
import { SITE, finnFiler, krevBygg, relativ } from "./felles.js";

const TILLATT_DOMENE = "sydnes.no";

// Filtyper som er tekst. Bilder og andre binærfiler hoppes over.
const TEKSTFILER = new Set([
  ".html", ".htm", ".css", ".js", ".mjs", ".json", ".xml", ".txt",
  ".svg", ".webmanifest", ".md", ".yml", ".yaml", ".csv", ".ics",
]);
const TEKSTFILER_UTEN_ENDELSE = new Set(["_headers", "_redirects"]);

const EPOST = /[a-z0-9._%+-]+@([a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,})/gi;

/** Gjør om vanlige måter å skjule @ på, slik at også de blir funnet. */
function avkod(tekst) {
  return tekst
    .replace(/&#0*64;|&#x0*40;|&commat;/gi, "@")
    .replace(/%40/g, "@");
}

krevBygg();

const filer = finnFiler(SITE, (fil) => {
  const navn = path.basename(fil);
  return TEKSTFILER.has(path.extname(fil).toLowerCase()) || TEKSTFILER_UTEN_ENDELSE.has(navn);
});

let antallFeil = 0;
for (const fil of filer) {
  const linjer = avkod(fs.readFileSync(fil, "utf8")).split("\n");
  linjer.forEach((linje, indeks) => {
    for (const treff of linje.matchAll(EPOST)) {
      if (treff[1].toLowerCase() !== TILLATT_DOMENE) {
        antallFeil++;
        console.error(`${relativ(fil)}:${indeks + 1}: ${treff[0]}`);
      }
    }
  });
}

if (antallFeil > 0) {
  console.error(
    `\nFeil: fant ${antallFeil} e-postadresse(r) som ikke slutter på @${TILLATT_DOMENE}.` +
      `\nBare @${TILLATT_DOMENE}-adresser er tillatt på nettstedet. Bytt dem ut, for eksempel med post@${TILLATT_DOMENE}.`,
  );
  process.exit(1);
}

console.log(`OK: ${filer.length} filer sjekket, bare @${TILLATT_DOMENE}-adresser.`);
