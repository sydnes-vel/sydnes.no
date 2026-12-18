// Felles innstillinger for hele nettstedet som ikke redigeres i CMS-et.
// Opplysninger om foreningen (navn, org.nr., e-post) ligger i innstillinger.yml.

export default {
  url: "https://www.sydnes.no",
  sprak: "nb",
  tittel: "Sydnes vel",
  beskrivelse: "Velforeningen for Sydnes, Nøstet og Dokken i Bergen.",
  tidssone: "Europe/Oslo",

  // Hovedmenyen. Legg til et punkt her samtidig som siden det peker til lages,
  // ellers feiler lenkesjekken i CI. Planlagte punkter (se AGENTS.md):
  //   Hva skjer (/hva-skjer/), Arrangementer (/arrangementer/), Saker (/saker/),
  //   Arkiv (/arkiv/), Om oss (/om-oss/, påkrevd av Google), Bli medlem (/bli-medlem/),
  //   Kontakt (/kontakt/).
  meny: [{ tekst: "Forside", url: "/" }],
};
