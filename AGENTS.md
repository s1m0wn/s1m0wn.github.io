# AGENTS.md

A personal security blog: CTF writeups, reverse engineering notes, and tools. Built with Astro, deployed to GitHub Pages.

## Commands

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # must pass before every commit
npm run preview  # serves dist/
```

There is no test suite and no linter. To verify a change, run `npm run build`, then look at the changed pages at 1440px and at 390px wide and check the browser console for errors.

## Layout

- `src/content/writeups/` holds the writeups (`YYYY-MM-DD-slug.md` or `.mdx`). `src/content/arsenal/` holds the tools. `src/content.config.ts` holds both schemas.
- `src/components/mdx/` holds the components that writeups can use: `StackViz`, `Flow`, `AttackPath`, `Flag`, `Callout`. `README.md` documents their props.
- `src/data/demos.ts` holds the data of the published diagrams.
- `src/data/dossier.ts` holds the facts of the home page: role, focus, experience, credentials, CTF results, and contact. A section with an empty list does not render.
- `src/styles/tokens.css` holds every color, size, and motion curve. Do not hardcode a value that has a token.
- `src/scripts/stepper.ts` is the engine for step-by-step components. `src/scripts/portal.ts` is the WebGL portal.

## Writing

- All text is in English: pages, writeups, code comments, commit messages, and this repository's metadata.
- Follow `.devin/skills/simple-english`: plain words, one idea per sentence, active voice, American spelling. Define an abbreviation the first time a writeup uses it.
- Use sentence case for headings and buttons.
- One term per concept. An entry in the list is a "writeup". A label on a writeup is a "tag".
- Do not invent facts about the author. Use only what is in `src/consts.ts` and in the content files.

## Design

- Read `.devin/skills/frontend-design` before you change the look, and `.devin/skills/animate` before you add motion.
- The portal is the only saturated object. Use the gold accent only for the main action on a screen, for an active state, and for the value that a diagram highlights. Text, code, and panels stay cool and neutral.
- Panels are frosted glass over the fixed sky (`.backdrop` in `src/styles/base.css`). Use the surface tokens in `tokens.css`, not opaque fills.
- Move things with `transform`, `opacity`, and `clip-path` only. Never animate a layout property such as `width`, `height`, `top`, or `margin`.
- Gate hover effects with `@media (hover: hover) and (pointer: fine)`.
- Every animation needs a `prefers-reduced-motion` path. Only the portal moves without input.
- The site must read correctly with JavaScript off.

## Dependencies

Pin exact versions. Prefer a version that is at least 7 days old. The site makes no third-party requests at run time: self-host fonts and scripts.

## Deploy

A push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages.
