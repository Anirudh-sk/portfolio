// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  compressHTML: false, // keeps the spaces between inline spans
  site: "https://portfolioanirudh.netlify.app",
  redirects: { "/resume": "/resume.pdf" },
  build: { inlineStylesheets: "always" }, // one request fewer before the first paint
});
