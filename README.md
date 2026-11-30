# s1m0wn.github.io

Blog personal — Jekyll + GitHub Pages. Tema oscuro tipo terminal, sin frameworks ni
dependencias de front-end.

```
_layouts/     default, home, post, page
_includes/    head, header, footer, post-card
_sass/        tokens, base, layout, prose, syntax
_posts/       posts en Markdown
assets/       css, js, img (favicon + og)
```

## Correr localmente

Requiere Ruby ≥ 3.

```bash
bundle install
bundle exec jekyll serve --livereload
# http://127.0.0.1:4000
```

Sin bundler:

```bash
gem install jekyll jekyll-feed jekyll-seo-tag jekyll-sitemap
jekyll serve --livereload
```

## Escribir un post

Crear `_posts/AAAA-MM-DD-slug.md`:

```yaml
---
title: "Título del post"
date: 2026-11-30 18:00:00 -0300
description: "Una línea que aparece en el listado y en las meta tags."
tags: [ctf, reversing]
---

Contenido en Markdown.
```

La URL queda en `/posts/slug/` (definido en `permalink` de `_config.yml`).

## Personalizar

| qué | dónde |
|---|---|
| nombre, tagline, descripción, URLs | `_config.yml` |
| colores, tipografía, anchos | `_sass/_tokens.scss` |
| colores del resaltado de código | `_sass/_syntax.scss` |
| navegación | `_includes/header.html` |
| about | `about.md` |
| imagen social (1200×630) | `assets/img/og.png` |

## Deploy

GitHub Pages compila la rama `main` directamente: `git push` y listo, sin Actions.

- URL: <https://s1m0wn.github.io>
- Feed: <https://s1m0wn.github.io/feed.xml>
- Sitemap: <https://s1m0wn.github.io/sitemap.xml>

Para deployar a mano (por ejemplo, a un hosting propio):

```bash
jekyll build   # genera _site/
```

## Notas

- Los tres posts iniciales son de ejemplo: editalos o borralos.
- `_site/` está en `.gitignore`: no se commitea el build.
- Solo se usan plugins incluidos en GitHub Pages (`jekyll-feed`, `jekyll-seo-tag`,
  `jekyll-sitemap`), así que el build del servidor no necesita configuración extra.
