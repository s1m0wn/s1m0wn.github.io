# s1m0wn.github.io

The source of my blog: writeups of capture the flag (CTF) challenges, reverse engineering notes, and the tools that I publish.

Live site: <https://s1m0wn.github.io>

The site is static. [Astro](https://astro.build) builds it and GitHub Pages hosts it. It has no trackers and makes no third-party requests.

## Run the site locally

You need Node.js 22.23.4 or later.

```bash
npm install
npm run dev      # http://localhost:4321, with live reload
npm run build    # writes the site to dist/
npm run preview  # serves dist/
```

## Write a writeup

1. Create a file in `src/content/writeups/`. Name it `YYYY-MM-DD-slug.md`. Use the `.mdx` extension if the writeup uses components. The URL is `/writeups/slug/`.
2. Start the file with this front matter:

   ```yaml
   ---
   title: "checksec: what it checks and why it matters"
   description: "One sentence. It appears in the list, in the search, and in link previews."
   date: 2026-11-27
   tags: [reversing, pwn, elf]
   kind: note        # writeup, note, tooling, or meta
   draft: false      # true keeps the file out of the build
   target:           # optional: the machine or the challenge
     name: Example
     platform: Hack The Box
     os: Linux
     difficulty: Easy
   ---
   ```

3. Write the body in Markdown. Every code block gets a language label and a copy button. Every `##` and `###` heading appears in the table of contents and in the search.

## Components for writeups

In an `.mdx` file you can use these components. You do not need to import them.

| Component | What it does |
|---|---|
| `<StackViz>` | Shows, step by step, how a payload overwrites a stack frame |
| `<Flow>` | Shows, step by step, a sequence of messages between actors |
| `<AttackPath>` | Summarizes the writeup as a chain of stages that link to sections |
| `<Flag>` | Hides a flag or a password under a bar until the reader presses it |
| `<Callout>` | A box for a note, a warning, or a danger |

### AttackPath, Flag, and Callout

```mdx
<AttackPath
  stages={[
    { label: 'Enumeration', detail: 'nmap, two open ports', href: '#enumeration' },
    { label: 'Foothold', detail: 'upload bypass', href: '#foothold' },
    { label: 'Root', detail: 'sudo misconfiguration', href: '#root' },
  ]}
/>

The user flag is <Flag>{'HTB{example_flag}'}</Flag>.

The root password is <Flag label="password">hunter2</Flag>.

<Callout type="warning" title="Check the scope first">
Scan only the hosts that you are allowed to test.
</Callout>
```

`Callout` accepts `type="note"` (the default), `type="warning"`, or `type="danger"`. A flag contains braces, so write it as a string in braces, as in the example.

### StackViz

```mdx
<StackViz
  title="A 16-byte buffer"
  regions={[
    { label: 'buf[16]', bytes: 16, kind: 'buffer' },
    { label: 'saved rbp', bytes: 8, kind: 'saved', value: '0x7ffe3b4c5d90' },
    { label: 'return address', bytes: 8, kind: 'ret', value: '0x4012c5', hint: 'main+47' },
  ]}
  payload={[
    { label: 'b"A" * 24', bytes: 24, fill: 0x41 },
    { label: 'p64(win)', bytes: 8, value: '0x401196', hint: 'win()' },
  ]}
  steps={[
    { upTo: 0, text: 'The frame before the program reads any input.' },
    { upTo: 24, text: 'The padding fills the buffer and overwrites the saved <code>rbp</code>.' },
    {
      upTo: 32,
      text: 'The last 8 bytes replace the return address.',
      outcome: { tone: 'jump', text: 'ret &rarr; win()' },
    },
  ]}
/>
```

- List the regions from the lowest address to the highest.
- The size of every region must be a multiple of 8 bytes.
- `kind` is `buffer`, `canary`, `saved`, or `ret`.
- `upTo` is the number of payload bytes that are written when the step is reached.
- `outcome.tone` is `jump` (yellow) or `abort` (red).
- A payload segment with `keep: true` writes back the value that was already there, as with a leaked canary.

### Flow

```mdx
<Flow
  title="A request through a reverse proxy"
  actors={['client', 'proxy', 'app']}
  intro="The client never talks to the app directly."
  messages={[
    { from: 0, to: 1, label: 'GET /admin', text: 'The client sends the request to the proxy.' },
    { from: 1, to: 2, label: 'GET /admin', text: 'The proxy forwards the request to the app.' },
    { from: 2, to: 1, label: '403', tone: 'evil', text: 'The app refuses the request.' },
  ]}
/>
```

`from` and `to` are indexes into `actors`. `tone` is `call` (the default), `write` (a dashed arrow), or `evil` (red). The diagrams in the published writeups keep their data in `src/data/demos.ts`, so that the home page can reuse it.

## Update the dossier

The home page is a public dossier: who I am, what I work on, and the evidence for it. The file `src/data/dossier.ts` holds its facts.

- `name` is the real name, shown under the alias. Leave it empty to show only the alias.
- `summary` is the short text at the top of the page.
- `role` and `org` are the job title and the employer.
- `focus` lists the areas that I work on. Each area names a tag, and the page shows the writeups with that tag as evidence.
- `experience`, `credentials`, and `ctf` are lists. A section appears on the page, and in the index on the left, when its list has an entry. The file has an example for each list.
- To show the official badge of a certification, put the image in `public/badges/` and set `badge: '/badges/name.svg'` on the entry.
- On a credential, `url` is the page of the issuer that verifies it, and `issued` is the month it was earned, as `YYYY-MM`. `wallet` is a public page that lists every credential.
- The About page builds its timeline from these lists: each credential, each CTF result, each role with a start date, and the first writeup.
- `contact` lists the ways to reach me. The first entry becomes the main button.
- `location` is optional. The facts panel at the top shows it.
- The home page lists the writeups and the tools first. Experience, credentials, and CTF results follow. The credentials are one row that scrolls sideways.
- `cv` is optional. Put a PDF in `public/` and set `cv: '/cv.pdf'` to show a download button.

## Add an entry to the arsenal

Create `src/content/arsenal/name.md`:

```yaml
---
name: dotfiles
summary: My Linux terminal configuration, ready to copy.
kind: config        # tool, config, or project
language: Shell
repo: https://github.com/s1m0wn/dotfiles
install: git clone https://github.com/s1m0wn/dotfiles
includes:
  - Zsh with Starship, zoxide, fzf, and helpers for Hack The Box
order: 1
---
```

## Change the design

| To change | Edit |
|---|---|
| The name, the description, the links, the navigation | `src/consts.ts` |
| Colors, type, spacing, motion curves | `src/styles/tokens.css` |
| The home page | `src/pages/index.astro` |
| The portal | `src/scripts/portal.ts` |
| The writeup page | `src/pages/writeups/[id].astro` |
| The image for link previews (1200 × 630) | `public/og.png` |

The look is a night sky outside the curve: a deep blue base, frosted panels that let the stars show through, and one portal. The portal is gold, after Evil Morty, and it is the only saturated object on a page. Gold appears in the interface only where the reader acts. The portal button in the header changes the accent to green, for dimension C-137. The site uses no art from the show.

The motion follows three rules:

- Only the portal moves without input, and it has a pause button.
- An animation in a writeup plays one step at a time, when the reader asks for the step.
- With "reduce motion" on, the portal stops and the diagrams jump between steps.

## Agent skills

The `.devin/skills/` directory holds the design, motion, and writing skills that I use with coding agents on this site. `.devin/skills/SOURCES.md` lists the source and the license of each skill. All the text on the site follows the `simple-english` skill: plain words and short sentences, written for technical readers who may not be native English speakers.

## Deploy

Push to `main`. The workflow in `.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages.

## Credits

- Fonts: Anybody, Atkinson Hyperlegible Next, and JetBrains Mono, all under the SIL Open Font License, from [Fontsource](https://fontsource.org).
- Animation: [GSAP](https://gsap.com).
