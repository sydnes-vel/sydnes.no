// Sjekk: Den gamle adressen /hf-bygget.html (3D-modellen av HF-bygget) skal
// fortsatt virke (AGENTS.md punkt 2.8 og 9).
// Kjøres med «npm run sjekk:hf-bygget» etter «npm run build».

import fs from "node:fs";
import path from "node:path";
import { SITE, krevBygg } from "./felles.js";

// TODO fase 3: Sett PAKREVD til true i samme pull request som flytter
// hf-bygget.html inn i src/. Til da gir sjekken bare en advarsel, fordi filen
// ikke er flyttet inn ennå.
const PAKREVD = false;

krevBygg();

const fil = path.join(SITE, "hf-bygget.html");

if (fs.existsSync(fil)) {
  console.log("OK: _site/hf-bygget.html finnes.");
} else if (PAKREVD) {
  console.error("Feil: _site/hf-bygget.html mangler. Adressen /hf-bygget.html skal fortsatt virke.");
  process.exit(1);
} else {
  const melding = "_site/hf-bygget.html finnes ikke ennå. Den flyttes inn i fase 3, og da blir denne sjekken påkrevd.";
  // Vises som en gul advarsel i GitHub.
  console.log(process.env.GITHUB_ACTIONS ? `::warning title=hf-bygget.html::${melding}` : `Advarsel: ${melding}`);
}
