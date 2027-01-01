# System Design Lessons

![Astro](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-14151A?logo=bun&logoColor=white)

A static site for teaching system design visually. It is based on study notes covering topics such as caching, consistency, concurrency, resilience, sharding and observability. The site and the notes are in Spanish.

**Status:** the fundamentals, all 19 lessons and the architecture and reference sections each have their own page. Most pages open with a diagram, and some diagrams are interactive.

## Lessons

The content is organised in four parts:

- **Fundamentals:** latency, throughput, availability, scaling and capacity planning.
- **19 lessons:** practical exercises with commented solutions.
- **Architecture:** networking, APIs, databases, consensus, security, cloud, analytics and costs.
- **Reference:** pattern catalogue, design methodology and cloud equivalents.

Performance figures in the notes are illustrative scenarios, not measured benchmarks.

## Getting started

Requires [Bun](https://bun.sh) and Node.js 22.23.4 or later. No environment variables are needed.

```sh
git clone https://github.com/PabloViniegra/system-design-lessons.git
cd system-design-lessons
bun install
bun run dev
```

The development server runs at `http://localhost:4321/system-design-lessons/`.

| Command           | Action                                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------------------- |
| `bun run dev`     | Start the development server                                                                             |
| `bun run build`   | Build the static site into `dist/`                                                                       |
| `bun run preview` | Preview the production build locally                                                                     |
| `bun run lint`    | Lint with Oxlint and the vendored anti-slop rules                                                        |
| `bun run check`   | Type-check with `astro check`                                                                            |
| `bun run og`      | Regenerate the share images in `public/og/` (needs the dev server and Google Chrome; accepts lesson ids) |

Use `bun run build`, not `bun build`, which runs Bun's own bundler.

## Deployment

Every push to `main` deploys the site to GitHub Pages at <https://pabloviniegra.github.io/system-design-lessons/>, using `.github/workflows/deploy.yml`. Because the site lives under a base path, prefix internal links with `import.meta.env.BASE_URL` and keep links in the lesson Markdown relative (`../redes/`).

## Project structure

```text
public/                 Files served as they are
src/components/         Shared visual primitives
src/components/scenes/  One diagram per lesson
src/content/lessons/    Lesson text (Markdown); the schema is in src/content.config.ts
src/layouts/            Base layout, which loads the global styles
src/lib/                Dot drawing, simulations and lesson ordering
src/pages/              Home page and lesson route
src/styles/             Tailwind CSS entry point
tools/og.sh             Share image capture
tools/oxlint/           Vendored lint rules
```

<!-- graphify:start -->

## Graphify — AI Knowledge Graph

This project uses [Graphify](https://github.com/Graphify-Labs/graphify) to generate a
local, git-ignored knowledge graph of the source code. Consult it for cross-file
relationships or impact; use direct search for small tasks or when the graph is unavailable.
Updates are manual unless Git hooks have explicitly been enabled.

### Setup (once per machine)

Use Python 3.11.5–3.14 in an environment you manage.

```bash
python -m pip install "graphifyy>=0.9.119"
python -m graphify extract . --code-only
```

> **Windows note:** always use `python -m graphify`, never `graphify` directly — the
> executable may not be on PATH.

### Manual update

```bash
python -m graphify update .
```

### Query the graph from your assistant

```
python -m graphify query "where is the projects store?"
python -m graphify path "ModuleA" "ModuleB"
python -m graphify explain "concept-name"
```

<!-- graphify:end -->
