// Felles hjelpefunksjoner for sjekkene i scripts/.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Roten av repoet. */
export const ROT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Mappen med det ferdig bygde nettstedet. */
export const SITE = path.join(ROT, "_site");

/**
 * Finner alle filer under en mappe (også i undermapper).
 * @param {string} mappe
 * @param {(fil: string) => boolean} [filter]
 * @returns {string[]} fulle filstier, sortert
 */
export function finnFiler(mappe, filter = () => true) {
  if (!fs.existsSync(mappe)) return [];
  return fs
    .readdirSync(mappe, { recursive: true, withFileTypes: true })
    .filter((oppforing) => oppforing.isFile())
    .map((oppforing) => path.join(oppforing.parentPath, oppforing.name))
    .filter(filter)
    .sort();
}

/** Stopper hvis nettstedet ikke er bygget. */
export function krevBygg() {
  if (!fs.existsSync(SITE)) {
    console.error("Fant ikke mappen _site/. Kjør «npm run build» først.");
    process.exit(1);
  }
}

/** Filsti relativt til roten av repoet, for lesbare meldinger. */
export function relativ(fil) {
  return path.relative(ROT, fil);
}
