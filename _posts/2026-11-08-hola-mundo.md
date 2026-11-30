---
title: hola, mundo
date: 2026-11-08 21:00:00 -0300
description: "Arranco un blog para dejar registro de lo que aprendo rompiendo cosas: CTF, reversing y notas de bajo nivel."
tags: [meta, jekyll]
---

Después de años de tener todo en notas sueltas, carpetas con nombres como `final_v2_bueno/` y capturas de pantalla que ya no me acuerdo por qué guardé, decidí armar un lugar donde esto quede ordenado y, de paso, le sirva a alguien más.

## por qué un blog

Aprender seguridad tiene una particularidad: el 90% del trabajo es entender *por qué* algo funciona. Los writeups que más me sirvieron nunca fueron los que decían "corré este comando y listo", sino los que explicaban qué estaba pasando en el medio.

Quiero escribir de la segunda forma. Aunque salga más largo. Aunque me equivoque y alguien me corrija en los comentarios del repo (bienvenido sea).

## sobre qué voy a escribir

- **CTF** — writeups con el razonamiento completo, incluyendo los callejones sin salida.
- **Reversing** — análisis estático y dinámico, mitigaciones, patrones que se repiten.
- **Bajo nivel** — memoria, ELF, syscalls, lo que haga falta para entender qué hace el binario.
- **Herramientas** — la config que uso todos los días y los atajos que me ahorran tiempo.

No prometo regularidad. Prometo que todo lo que publique lo probé antes.

## cómo está hecho esto

El sitio es estático: no hay base de datos, no hay panel de admin, no hay nada que se pueda caer a las 3 de la mañana.

| pieza | detalle |
|---|---|
| Jekyll | posts en Markdown, Liquid para las plantillas |
| GitHub Pages | build y hosting, deploy automático desde `main` |
| JetBrains Mono | una sola tipografía, para todo |
| CSS propio | sin frameworks, sin dependencias |

Todo el código está en [github.com/s1m0wn/s1m0wn.github.io](https://github.com/s1m0wn/s1m0wn.github.io).

## suscribirse

No tengo newsletter ni nada parecido, pero sí hay [feed RSS]({{ '/feed.xml' | relative_url }}):

```bash
$ curl -s https://s1m0wn.github.io/feed.xml | head -20
```

> Si llegaste hasta acá leyendo un post que no existe todavía, gracias por la paciencia. El próximo ya está en borrador.
