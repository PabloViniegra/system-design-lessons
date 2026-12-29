# System Design Lessons

![Astro](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-14151A?logo=bun&logoColor=white)

A static landing page for teaching system design visually. It is based on study notes covering topics such as caching, consistency, concurrency, resilience, sharding and observability. The site and the notes are in Spanish.

**Status:** early development. The project setup and base layout are in place; the visual lessons are not built yet.

## Lessons

The source material is a 33-page PDF, [`System_Design_Lecciones.pdf`](docs/lessons/System_Design_Lecciones.pdf):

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

The development server runs at `http://localhost:4321`.

| Command | Action |
| --- | --- |
| `bun run dev` | Start the development server |
| `bun run build` | Build the static site into `dist/` |
| `bun run preview` | Preview the production build locally |

Use `bun run build`, not `bun build`, which runs Bun's own bundler.

## Project structure

```text
docs/lessons/   Source study notes (PDF)
public/         Files served as they are
src/layouts/    Base layout, which loads the global styles
src/pages/      Routes
src/styles/     Tailwind CSS entry point
```
