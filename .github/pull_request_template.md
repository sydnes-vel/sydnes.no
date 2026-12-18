## Hva

<!-- Kort beskrivelse av endringen. -->

## Hvorfor

<!-- Hvilken fase eller oppgave gjelder det? Lenk til sak eller plandokument hvis det finnes. -->

## Slik er det testet

<!-- Hvilke kommandoer er kjørt (npm run build, npm run sjekk), og hva er sjekket for hånd? -->

## Skjermbilder

<!-- Mobil (360 px) og PC. -->

## Nye avhengigheter

<!-- For hver ny npm-pakke: hvorfor, alternativer, vedlikeholdsstatus. Skriv «Ingen» hvis det ikke er noen. -->

## Manuelle steg for mennesker

<!-- DNS, secrets, Cloudflare-innstillinger og annet en agent ikke har tilgang til. Skriv «Ingen» hvis det ikke er noen. -->

## Forhåndsvisning

<!-- Lenke fra Cloudflare når den er klar. -->

## Sjekkliste

Krav fra Google for Nonprofits (AGENTS.md punkt 7):

- [ ] «Om oss» i hovedmenyen på alle sider
- [ ] /om-oss/ har delene Visjon, Mål og målsettinger, Hva vi gjør, Arrangementer, Styret, Organisasjonsopplysninger og Historie
- [ ] Bunnteksten på alle sider viser «Sydnes vel (tidligere Sydnes og Nøstet Velforening) · Org.nr. 994 444 816 · post@sydnes.no» som vanlig tekst
- [ ] Ingen e-postadresser utenom @sydnes.no i `_site`
- [ ] Tydelig innmeldingsknapp på /bli-medlem/

Kvalitet (AGENTS.md punkt 8):

- [ ] Universell utforming (WCAG 2.1 AA): `lang="nb"`, hopp-til-innhold-lenke, synlig fokus, riktige overskrifter, kontrast, alt-tekster
- [ ] Testet i 360 px bredde og på PC
- [ ] Fungerer uten JavaScript (unntatt /admin/) og med tastatur
- [ ] Ingen eksterne skript eller fonter (unntatt Sveltia på /admin/)
- [ ] Unik tittel og beskrivelse, kanonisk adresse
- [ ] Sikkerhetsheadere i `_headers`
