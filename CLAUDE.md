# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A static, single-page portfolio of the user's Udemy courses in plain HTML, CSS and JavaScript. The UI text, identifiers (CSS classes, variables) and comments are in Portuguese (pt-BR); keep new code consistent.

There is no build step, package manager, linter or test suite. The git remote is `https://github.com/matheuzcapdevila/udemy_portfolio` (branch `main`).

## Commands

- Preview: open `index.html` in a browser.
- Download course covers into `capas/`: `python baixar_capas.py` (standard library only, skips files that already exist). At the time of writing, Python was not installed on this machine: `python` and `python3` resolve to the Microsoft Store alias.

Verify changes by hand in the browser: each filter shows only its category and `Todos` restores all cards; at about 375px wide there is no horizontal scroll and the grid is one column; a missing image does not break the layout.

## Architecture

The site is `index.html`, `style.css` and `script.js` at the root (`css/` and `js/` are empty). The course cards are the 8 courses from `cursos.json` with the highest `progresso_percentual` (ties broken by most recent `ultimo_acesso`), with covers from `capas/`. The cards and hero counters are generated from `cursos.json` by the project skill `atualizar-cursos` (`node .claude/skills/atualizar-cursos/scripts/atualizar.js`), so edit the JSON or the card template in that script, not the generated HTML.

- Filtering is DOM-only: `script.js` matches each button's `data-filtro` against each card's `data-categoria` and toggles `hidden`. A new category needs both the button and the value on the cards.
- The hero counters (courses, completed, in progress, video hours) are rewritten by the same script.
- Colors are CSS variables in `:root`; the theme is light with purple `--roxo`.

`PLANO.md` is the plan that produced the current version. Its decisions: keep the purple light theme, write courses by hand in HTML with no data file, and leave dark theme and hosting out of scope.

## Real course data

- `cursos.json`: the real courses, with title, description, instructors, rating, progress, `situacao` (`concluido`, `em_andamento`, `nao_iniciado`), video hours or question count, `tema`, URL and more. `tema` holds Udemy's topics, which do not map one-to-one onto the site's filters (Dados, Nuvem, Office, Redes e TI), which are assigned by hand (the `categoria` field). Not every course is completed.
- `baixar_capas.py`: the cover list is hardcoded, not read from `cursos.json`, and files are saved as `capas/NN-slug.jpg`.
- `Meus cursos na Udemy.zip`: a separate self-contained catalog page (inline CSS and JS, its own visual style) with covers in `img/<course id>.jpg`. It is not part of the site above.
