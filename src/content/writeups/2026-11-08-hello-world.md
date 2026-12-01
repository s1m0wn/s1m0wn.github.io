---
title: "hello, world"
description: "I am starting a blog to keep a record of what I learn by breaking things: CTF writeups, reverse engineering, and low-level notes."
date: 2026-11-08
tags: [meta]
kind: meta
---

For years I kept everything in scattered notes, in folders with names like `final_v2_good/`, and in screenshots that I no longer remember saving. I decided to build one place where all of this stays in order. I hope it helps someone else too.

## Why a blog

Most of the work in learning security is understanding *why* something works. The writeups that helped me most never said "run this command and you are done". They explained what happened between the command and the result.

I want to write that second kind of writeup, even when it takes more words, and even when I get something wrong and someone corrects me in an issue on the repository. Corrections are welcome.

## What I will write about

- **CTF (capture the flag).** Writeups with the full reasoning, including the attempts that did not work.
- **Reverse engineering.** Static and dynamic analysis, mitigations, and the patterns that repeat.
- **Low level.** Memory, ELF files, syscalls, and whatever else it takes to understand what a binary does.
- **Tools.** The configuration that I use every day and the shortcuts that save me time.

I do not promise a schedule. I promise that I test everything before I publish it.

## How this site is built

The site is static. It has no database and no admin panel, so nothing can fail at 3 in the morning.

| Part | Details |
|---|---|
| Astro | Posts in Markdown and MDX, with animated components inside the writeups |
| GitHub Pages | Hosting, with an automatic deploy from `main` through GitHub Actions |
| Anybody, Atkinson Hyperlegible, and JetBrains Mono | Headings, text, and code |
| Hand-written CSS | No style frameworks |

All the code is at [github.com/s1m0wn/s1m0wn.github.io](https://github.com/s1m0wn/s1m0wn.github.io).

## Subscribe

I do not have a newsletter, but the site has an [RSS feed](/feed.xml):

```bash
$ curl -s https://s1m0wn.github.io/feed.xml | head -20
```

> If you read this far in a post that has no real content yet, thank you for your patience. The next post is already a draft.
