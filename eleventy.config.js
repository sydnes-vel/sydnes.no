// Oppsett for Eleventy (https://www.11ty.dev/docs/config/).
// Nettstedet bygges fra mappen src/ til mappen _site/ med «npm run build».

import YAML from "yaml";

export default function (eleventyConfig) {
  // Datafiler i src/_data/ kan skrives i YAML (.yml), slik Sveltia CMS lagrer dem.
  eleventyConfig.addDataExtension("yml,yaml", (innhold) => YAML.parse(innhold));

  // Filer som kopieres uendret til _site/.
  eleventyConfig.addPassthroughCopy("src/assets");
  // Cloudflare leser _headers og _redirects fra roten av _site/.
  eleventyConfig.addPassthroughCopy("src/_headers");
  eleventyConfig.addPassthroughCopy("src/_redirects");

  // Følg endringer i CSS når du kjører «npm start».
  eleventyConfig.addWatchTarget("src/assets/");
}

export const config = {
  dir: {
    input: "src",
    output: "_site",
    includes: "_includes",
    data: "_data",
  },
  // Bare Nunjucks- og Markdown-filer blir sider. HTML-filer (som hf-bygget.html)
  // skal kopieres uendret, ikke behandles som maler.
  templateFormats: ["njk", "md"],
  // Tekst fra CMS-et (Markdown) kjøres ikke gjennom en malmotor. Da kan ikke
  // tegn som {{ eller {% i en nyhet ødelegge bygget.
  markdownTemplateEngine: false,
};
