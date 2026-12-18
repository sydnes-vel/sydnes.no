// Sjekk: Kategorier og emneknagger skal stemme overens overalt (AGENTS.md punkt 5).
//  1. src/_data/taksonomi.yml (fasiten) er gyldig: riktige felt, gyldige og unike slugs.
//  2. Valgene i src/admin/config.yml (Sveltia CMS) er de samme som i fasiten.
//  3. Innholdet i src/innhold/ bruker bare kategorier og emneknagger fra fasiten.
// Kjøres med «npm run sjekk:taksonomi». Trenger ikke bygget nettsted.

import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { ROT, finnFiler, relativ } from "./felles.js";

const TAKSONOMI = path.join(ROT, "src/_data/taksonomi.yml");
const CMS_CONFIG = path.join(ROT, "src/admin/config.yml");
const INNHOLD = path.join(ROT, "src/innhold");

const GYLDIG_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Felt i CMS-et og i front matter som skal bruke verdier fra fasiten.
const KATEGORIFELT = ["kategori"];
const EMNEKNAGGFELT = ["emneknagger", "emneknagg"];

const feil = [];

// 1. Fasiten

function lesYaml(fil) {
  try {
    return YAML.parse(fs.readFileSync(fil, "utf8"));
  } catch (error) {
    console.error(`Feil: kunne ikke lese ${relativ(fil)}: ${error.message}`);
    process.exit(1);
  }
}

function sjekkListe(taksonomi, navn) {
  const liste = taksonomi?.[navn];
  if (!Array.isArray(liste) || liste.length === 0) {
    feil.push(`${relativ(TAKSONOMI)}: «${navn}» mangler eller er tom`);
    return new Map();
  }
  const slugs = new Map();
  liste.forEach((oppforing, indeks) => {
    const hvor = `${relativ(TAKSONOMI)}: ${navn} nr. ${indeks + 1}`;
    if (typeof oppforing?.slug !== "string" || !GYLDIG_SLUG.test(oppforing.slug)) {
      feil.push(`${hvor}: ugyldig slug «${oppforing?.slug}» (bruk små bokstaver a–z, tall og bindestrek)`);
      return;
    }
    if (typeof oppforing.navn !== "string" || oppforing.navn.trim() === "") {
      feil.push(`${hvor}: mangler navn`);
    }
    if (slugs.has(oppforing.slug)) {
      feil.push(`${hvor}: slug «${oppforing.slug}» finnes allerede`);
    }
    slugs.set(oppforing.slug, oppforing.navn);
  });
  return slugs;
}

const taksonomi = lesYaml(TAKSONOMI);
const kategorier = sjekkListe(taksonomi, "kategorier");
const emneknagger = sjekkListe(taksonomi, "emneknagger");

// 2. CMS-oppsettet

/** Går gjennom alle objekter i config.yml og finner select-felt med et gitt navn. */
function finnSelectFelt(node, navn, funnet = []) {
  if (Array.isArray(node)) {
    node.forEach((barn) => finnSelectFelt(barn, navn, funnet));
  } else if (node && typeof node === "object") {
    if (navn.includes(node.name) && node.widget === "select") funnet.push(node);
    Object.values(node).forEach((barn) => finnSelectFelt(barn, navn, funnet));
  }
  return funnet;
}

function sjekkCmsFelt(config, feltnavn, fasit, hva) {
  for (const felt of finnSelectFelt(config, feltnavn)) {
    const hvor = `${relativ(CMS_CONFIG)}: feltet «${felt.name}» (${felt.label ?? "uten etikett"})`;
    const valg = (felt.options ?? []).map((valg) =>
      typeof valg === "object" ? { verdi: valg.value, etikett: valg.label } : { verdi: valg },
    );
    const verdier = new Set(valg.map((v) => v.verdi));
    for (const slug of fasit.keys()) {
      if (!verdier.has(slug)) feil.push(`${hvor}: mangler ${hva} «${slug}» fra taksonomi.yml`);
    }
    for (const { verdi, etikett } of valg) {
      if (!fasit.has(verdi)) {
        feil.push(`${hvor}: ${hva} «${verdi}» finnes ikke i taksonomi.yml`);
      } else if (etikett !== undefined && etikett !== fasit.get(verdi)) {
        feil.push(`${hvor}: etiketten «${etikett}» for «${verdi}» skal være «${fasit.get(verdi)}» som i taksonomi.yml`);
      }
    }
  }
}

if (fs.existsSync(CMS_CONFIG)) {
  const config = lesYaml(CMS_CONFIG);
  sjekkCmsFelt(config, KATEGORIFELT, kategorier, "kategorien");
  sjekkCmsFelt(config, EMNEKNAGGFELT, emneknagger, "emneknaggen");
} else {
  // TODO fase 2: Når Sveltia CMS er satt opp, skal manglende config.yml være en feil.
  console.log(`Advarsel: ${relativ(CMS_CONFIG)} finnes ikke ennå (kommer i fase 2). Hopper over den delen.`);
}

// 3. Innholdet

function lesFrontMatter(fil) {
  const tekst = fs.readFileSync(fil, "utf8");
  const treff = tekst.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!treff) return {};
  try {
    return YAML.parse(treff[1]) ?? {};
  } catch (error) {
    feil.push(`${relativ(fil)}: front matter er ikke gyldig YAML: ${error.message}`);
    return {};
  }
}

function somListe(verdi) {
  if (verdi === undefined || verdi === null || verdi === "") return [];
  return Array.isArray(verdi) ? verdi : [verdi];
}

const innholdsfiler = finnFiler(INNHOLD, (fil) => fil.endsWith(".md"));
for (const fil of innholdsfiler) {
  const data = lesFrontMatter(fil);
  for (const felt of KATEGORIFELT) {
    for (const verdi of somListe(data[felt])) {
      if (!kategorier.has(verdi)) feil.push(`${relativ(fil)}: ukjent kategori «${verdi}» i feltet «${felt}»`);
    }
  }
  for (const felt of EMNEKNAGGFELT) {
    for (const verdi of somListe(data[felt])) {
      if (!emneknagger.has(verdi)) feil.push(`${relativ(fil)}: ukjent emneknagg «${verdi}» i feltet «${felt}»`);
    }
  }
}

if (feil.length > 0) {
  console.error(feil.join("\n"));
  console.error(
    `\nFeil: ${feil.length} problem(er) med kategorier eller emneknagger.` +
      `\nFasiten er src/_data/taksonomi.yml. CMS-oppsett og innhold må bruke de samme verdiene.`,
  );
  process.exit(1);
}

console.log(
  `OK: ${kategorier.size} kategorier og ${emneknagger.size} emneknagger i taksonomi.yml, ` +
    `${innholdsfiler.length} innholdsfiler sjekket.`,
);
