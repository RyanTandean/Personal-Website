# ryantandean.com

My personal site, styled as a field notebook: graph paper, figures built from real data, and hand-drawn annotations. It's a static [Astro](https://astro.build) site. The page ships as plain HTML and CSS, plus two small scripts (the loops around experience entries and the copy-email button).

## Running it

You need Node 24 (see `.node-version`). Astro 7 needs Node 22.23.4 or newer.

```bash
npm install
npm run dev      # local dev server at http://localhost:4321
npm run ci       # type-check, then production build into dist/
npm run preview  # serve the built site
npm test         # build, then run the browser tests
```

## Tests

`tests/site.spec.ts` uses Playwright to test the built site in Chrome (desktop and phone sizes) and Edge (desktop):

- axe accessibility checks on the home and 404 pages, in light and dark mode
- nothing overflows sideways on a 320px phone, and handwritten notes stay inside their loops
- the top nav and decision-tree links reach their sections, and the résumé link returns a PDF
- "+ more" opens and closes, and the copy button copies the email address
- Tab reaches every control, and each shows a visible focus style

They use the Chrome and Edge already installed on your machine, so there is nothing extra to download. `npm run e2e -- --project=desktop-edge` runs one browser. `npm run e2e` runs the tests without rebuilding. They serve `dist/` with `tests/serve.mjs`, a small static server that returns the 404 page for unknown URLs, as Cloudflare Pages does.

## Editing content

| What | Where |
| --- | --- |
| Name, status badge, email, links, keywords | `src/data/site.ts` |
| Experience entries and school terms (timeline) | `src/data/experience.ts` |
| Projects | `src/content/projects/*.md`, one file per project |
| Résumé | `public/RyanTandeanResume.pdf` |
| Colours and fonts | `src/styles/global.css` |

**Adding a project:** copy one of the files in `src/content/projects/`, change the frontmatter, and write the description as the body. `order` sets its position. `figure` is optional and is either a `runtime` bar chart or a `pipeline` diagram. The schema is in `src/content.config.ts`, and `npm run check` reports anything missing.

**Adding a role:** add an object to `roles` in `src/data/experience.ts`, newest first. The timeline, the decision tree's role count, and the entry update automatically. Org colours are the `--c-*` tokens in `global.css`. The handwritten `note` is optional; keep it to facts you can share publicly.

## How it's built

```
src/
  pages/index.astro         the one page; composes the sections below
  layouts/Base.astro        <head>, SEO tags, fonts, top bar, footer
  components/
    Hero.astro              status badge, name, abstract
    DecisionTree.astro      Fig. 0, the navigation (no JS; path highlight is CSS :has)
    Timeline.astro          Fig. 1, roles and school terms, laid out at build time
    ExperienceEntry.astro   one role, with its hand-drawn loop and "+ more" details
    ProjectEntry.astro      one project and its figure
    figures/                RuntimeFigure, PipelineFigure
    Contact.astro           email, copy button, links
  lib/hand.ts               seeded generators for the hand-drawn marks
  data/                     site details and experience
  content/projects/         project write-ups (Markdown)
```

The hand-drawn marks (loops, rings, underlines, arrows) come from `src/lib/hand.ts`. They're seeded, so each mark is slightly different but identical on every build. Most are drawn at build time; only the loops around experience entries are drawn in the browser, because they need the entry's real size.

## Deploying

The site is hosted on Cloudflare Pages, connected to this repo, and deploys on every push to `main`. Pull requests get preview URLs.

- Build command: `npm run build`
- Output directory: `dist`
- Node version: read from `.node-version`

The domain is registered at Porkbun, and its DNS points to the Cloudflare Pages project. GitHub Actions (`.github/workflows/check.yml`) runs the type check, build and browser tests on every push and PR.
