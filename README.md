# s1m0wn.github.io

Blog de seguridad ofensiva: writeups de CTF, reversing y notas de bajo nivel.
Jekyll puro, sin frameworks de CSS ni build de JavaScript.

El tema se llama **portal**: espacio profundo, un solo acento verde y una grieta
que gira. La idea es que el contenido sea lo único ruidoso de la página.

```
_layouts/     default, home, post, page, plain
_includes/    head, header, footer, post-card, portal
_sass/        tokens, fonts, base, layout, prose, syntax
_posts/       posts en Markdown
assets/       css, js, fuentes, favicon, og
```

## Correr localmente

```bash
bundle install
bundle exec jekyll serve --livereload   # http://127.0.0.1:4000
```

Si bundler falla por las gemas nativas, alcanza con:

```bash
gem install jekyll jekyll-feed jekyll-seo-tag jekyll-sitemap
jekyll serve --livereload
```

## Escribir un post

Crear `_posts/AAAA-MM-DD-slug.md`:

```yaml
---
title: "checksec: qué mira y por qué te importa"
date: 2026-11-27 22:15:00 -0300
description: "Una línea que aparece en el listado y en las meta tags."
tags: [reversing, pwn, elf]
---
```

La URL queda en `/posts/slug/`.

### Callouts

```markdown
<div class="callout tip" markdown="1">
Nota al margen.
</div>

<div class="callout warn" markdown="1">
Cuidado con esto.
</div>

<div class="callout danger" markdown="1">
Esto rompe cosas.
</div>
```

### Código

Los bloques con lenguaje muestran la etiqueta y el botón de copiar solos:

````markdown
```bash
$ checksec --file=./chall
```
````

### Tablas y citas

Las tablas y los `>` blockquotes ya tienen estilo; no hace falta clase extra.

## Personalizar

| qué | dónde |
|---|---|
| nombre, tagline, descripción, URLs | `_config.yml` |
| colores, tipografía, medidas | `_sass/_tokens.scss` |
| hero y secciones del home | `_layouts/home.html` |
| portal (la esfera) | `_includes/portal.html` + `.portal*` en `_sass/_layout.scss` |
| resaltado de código | `_sass/_syntax.scss` |
| navegación | `_includes/header.html` |
| about | `about.md` |
| imagen social (1200×630) | `assets/img/og.png` |

## Paleta

| token | valor | uso |
|---|---|---|
| `--ink` | `#05070c` | fondo |
| `--fg` | `#e8eef7` | texto |
| `--fg-dim` | `#99a7ba` | texto secundario |
| `--fg-faint` | `#718091` | metadatos |
| `--portal` | `#7cf29b` | acento único |
| `--portal-deep` | `#2fbe63` | números de sección |
| `--morty` | `#f0e078` | valores, warnings |
| `--rick` | `#8fd8f5` | keywords, flags |
| `--danger` | `#ff6270` | errores |

Tipografías auto-hospedadas (OFL): Space Grotesk, Inter y JetBrains Mono,
subset latino. Cero requests a terceros, cero trackers.

## Deploy

GitHub Pages compila `main` directamente: `git push` y listo, sin Actions.

- <https://s1m0wn.github.io>
- <https://s1m0wn.github.io/feed.xml>
- <https://s1m0wn.github.io/sitemap.xml>

Para deployar a mano:

```bash
jekyll build   # genera _site/
```

## Notas

- `_site/` está en `.gitignore`.
- Solo plugins incluidos en GitHub Pages: `jekyll-feed`, `jekyll-seo-tag`,
  `jekyll-sitemap`.
- El sitio está pensado para modo oscuro; respeta `prefers-reduced-motion`.
