# Portfolio

Astro single page site for K Sai Anirudh, live at https://portfolioanirudh.netlify.app. No UI framework: the interactions are small TypeScript modules plus anime.js.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # output in dist/
```

Netlify builds with `netlify.toml`: Node 22, publish `dist`, security and cache headers.

## Where things live

| Path | Holds |
| --- | --- |
| `src/components/*.astro` | One file per section; most copy is written straight in the markup |
| `src/data/faqs.json` | The questions, shown on the page and in the structured data |
| `src/data/work.json` | Project cards: team size, stack icons, metric |
| `src/data/skills.json` | Everything in the skills section |
| `src/data/schema.ts` | JSON-LD: person, site, FAQ, books, papers |
| `src/layouts/Base.astro` | Title, description, social tags, icons |
| `src/components/Icon.astro` | One icon: `<Icon name="logos:python" />`. Colour logos become files via `pages/logos/` |
| `src/styles/global.css` | Palette, type and layout |
| `src/styles/effects.css` | Particle layer, spotlight, island, tabs |
| `src/styles/visual.css` | Header, hero, about, products, projects, FAQ, contact |
| `src/styles/{method,writing,toolkit,journey}.css` | One file for each of those sections |
| `src/scripts/` | `field.ts` particles, `main.ts` scroll scenes, `widgets.ts`, `demos.ts`, `ticker.ts` |
| `public/media/`, `public/shots/` | Photo, logos, site screenshots, book covers, project images |
| `public/` | `robots.txt`, `sitemap.xml`, `llms.txt`, `llms-full.txt`, manifest, icons, `og.png`, `resume.pdf` |

Each section's particle shape and strength come from its `data-shape` and `data-alpha` attributes.
Shapes: `zero`, `one`, `lens`, `wave`, `network`, `chart`, `noise`. The section menu is `TOPICS` in `widgets.ts`.

## When something changes

- New resume: replace `public/resume.pdf`. `/resume` redirects to it.
- Edit a question: change `faqs.json`, then copy the answer into `public/llms-full.txt`.
- Any content change: update the date in `sitemap.xml`, `schema.ts`, the footer and `llms.txt`.

## House rules

- Motion always runs. Do not add `prefers-reduced-motion` checks.
- Company projects stay brief and link to `aivirex.in/projects/<slug>`. No per project pages or project structured data here.
- Type is Unbounded (display) and Manrope (body), set by `--display` and `--body` in `global.css`; sizing in `type.css`.
- Scroll effects animate font weight. Avoid `font-stretch`: Unbounded has no width axis.
- No made up numbers.
- Copy: answer first, numerals, straight quotes, no em dashes, sentences under 30 words. Keep the FAQ visible.

## Credits

Interaction designs adapted from Motion Primitives (ibelick) and Watermelon UI, both MIT.
anime.js (Julian Garnier), MIT. Unbounded and Manrope fonts, SIL OFL 1.1.
Icons: Phosphor (MIT), Devicon (MIT), SVG Logos and Simple Icons (CC0), via the Iconify JSON packages.
Product, tool and institution names and logos are trademarks of their owners. Screenshots in `public/media` were taken from the live product pages in November 2026.

## Older material

`legacy-site/portfolio-cra.zip` is the previous React app.
