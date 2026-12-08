# KitBuild

A modern reimplementation of the [KitBuild Concept Map](https://collab.kit-build.net/) platform using contemporary web technologies. Originally built as part of a bachelor thesis.

---

## What is KitBuild?

KitBuild is a modern, researcher-friendly reimplementation of the KitBuild Concept Map platform originally developed by the [Learning Engineering Laboratory at Hiroshima University](https://lel.main.jp/kb/).

The original system (operational since 2009) pioneered automatic diagnosis of concept maps for formative assessment. This reimplementation aims to:

- Provide a cleaner, more accessible interface for researchers and educators. Everything is managed in a single place: pre-test, post-test, delayed-test, questionnaires — no external platforms like Google Forms needed.
- Run on modern web infrastructure (Cloudflare Workers + D1). No VPS required to deploy.

All core assessment methods — automatic map diagnosis, kit generation algorithms, feedback frameworks — come directly from the original KitBuild research. This reimplementation **does not** introduce new pedagogical approaches; it reimplements the proven ones in a more maintainable, extensible form. All credits belong to the original researchers.

---

## About KitBuild

KitBuild is a pedagogical approach developed by Tsukasa Hirashima and colleagues at Hiroshima University. The original system has been used across 1700+ institutions worldwide for:

- Automatic diagnosis of student understanding through concept map reconstruction
- Formative assessment in large classroom settings
- Visualizing gaps between instructor expectations and student comprehension

### Original System

- Live System: [collab.kit-build.net](https://collab.kit-build.net/)
- Homepage: [lel.main.jp/kb](https://lel.main.jp/kb)

### Foundational Research

The KitBuild methodology is backed by extensive peer-reviewed research:

| Paper                                                                                                                                   | Authors             | Year |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ---- |
| [Framework of Kit-Build Concept Map for Automatic Diagnosis](https://telrp.springeropen.com/articles/10.1186/s41039-015-0018-9)         | Hirashima et al.    | 2015 |
| [The Practical Use of Kit-Build Concept Map on Formative Assessment](https://telrp.springeropen.com/articles/10.1186/s41039-017-0060-x) | Pailai et al.       | 2017 |
| [Collaborative Concept Mapping with Reciprocal Kit-Build](https://link.springer.com/article/10.1186/s41039-020-00136-6)                 | Hayashi & Hirashima | 2020 |
| [Evaluating the Kit-Build Process Using Sub-Map Scoring](https://rptel.apsce.net/index.php/RPTEL/article/view/2024-19021)               | Rismanto et al.     | 2024 |

---

## How It Works

The KitBuild method follows a 4-step cycle:

1. Goal Map: Instructor creates an expert concept map showing correct relationships
2. Kit Generation: System disassembles the goal map into components (concepts + links)
3. Reconstruction: Students rebuild the map from the kit, demonstrating their understanding
4. Automatic Diagnosis: System compares student maps against the goal map and identifies misconceptions

This approach reduces cognitive load on students (no need to invent terminology) while giving instructors precise, actionable data about understanding gaps.

---

## Features

KitBuild reimplements the core KitBuild workflow with modern tooling:

| Feature                  | Description                                                                 |
| ------------------------ | --------------------------------------------------------------------------- |
| Concept Map Editor       | Visual editor for creating goal maps with bi-directional/multi-link support |
| Automatic Kit Generation | Disassembles goal maps into student-ready activity kits                     |
| Map Diagnosis            | Automatic comparison of learner maps against goal maps                      |
| Extended Assessments     | Quiz builder for MCQ, text, and Likert-scale questions (research extension) |
| Assignment Management    | Deadlines, time limits, access controls                                     |
| Research Dashboard       | Analytics and exportable data for research analysis                         |
| Feedback System          | Targeted feedback based on diagnosis results                                |

---

## Quick Start (Development)

```bash
# Install dependencies
vp install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Push database schema
vpx drizzle-kit push

# Start development server
vp dev
```

Visit http://localhost:5173

This project is using these tech stack, so check their respective documentations for further information:

- [Tanstack Start](https://tanstack.com/start/latest)
- [Vite+](https://viteplus.dev)
- [Drizzle](https://orm.drizzle.team/)
- [TailwindCSS](https://tailwindcss.com/)
- [Effect](https://effect.website)

---

## Deploying to Cloudflare Workers

[Alchemy](https://alchemy.run) deploys the app: `alchemy.run.ts` declares the Worker, the D1 database and the custom domain. The R2 bucket `kitbuild-materials` is looked up, not managed, so a deploy never creates or deletes it.

### Prerequisites

- A Cloudflare account and an API token that can edit Workers, D1 and R2
- The R2 bucket `kitbuild-materials` (`wrangler r2 bucket create kitbuild-materials`)

### Local development

```bash
vp run dev    # alchemy dev: local Worker on http://localhost:5173 with a local D1
```

### Deploy

Pushes to `master` deploy through the `Deploy` job in `.github/workflows/ci.yml`. Set these in the repository's `production` environment:

| Name                    | Type   | Purpose                             |
| ----------------------- | ------ | ----------------------------------- |
| `CLOUDFLARE_ACCOUNT_ID` | var    | Account that owns the Worker and D1 |
| `CLOUDFLARE_API_TOKEN`  | secret | Token Alchemy deploys with          |
| `BETTER_AUTH_SECRET`    | secret | Session signing key (32+ chars)     |

To deploy by hand, export the same variables and run `vp run deploy`.

### Database migrations

The schema lives in `src/server/db/schema`. After changing it, run `vp run db:generate`. It writes drizzle-kit output to `drizzle/` and copies the SQL into `migrations/`, which Alchemy applies to D1 on the next deploy.

### Environment Reference

| Variable             | Type       | Purpose                                      |
| -------------------- | ---------- | -------------------------------------------- |
| `DB`                 | D1 binding | Application database                         |
| `MATERIAL_IMAGES`    | R2 binding | Image storage bucket                         |
| `BETTER_AUTH_SECRET` | secret     | Session signing key (32+ chars)              |
| `BETTER_AUTH_URL`    | env        | Auth callback URL (set by `alchemy.run.ts`)  |
| `SITE_URL`           | env        | Canonical site URL (set by `alchemy.run.ts`) |

`DATABASE_MODE=local` (SQLite file) or `remote` (Turso) switches the app to libsql. The Docker deployment and the seed scripts use it.

---

## Deploying with Docker (self-hosted)

Prefer to run KitBuild on your own server instead of Cloudflare Workers? The Docker image builds the app for a **Bun runtime** and serves it as a regular HTTP server with a local SQLite database and on-disk image storage.

```bash
cp .env.example .env        # then set DATABASE_MODE=local, TURSO_DATABASE_URL=file:/app/data/kitbuild.sqlite
vp run docker:up            # build + start (migrations run automatically)
# → open http://localhost:3000
```

Full instructions — including the production setup, environment reference, persistence, and backups — are in [docs/docker.md](docs/docker.md).

---

## Attribution

- Original research and algorithms: Tsukasa Hirashima and colleagues
- Original system: [collab.kit-build.net](https://collab.kit-build.net/)

If you use KitBuild for research, please cite the original KitBuild papers to acknowledge the foundational work.

## License

See [LICENSE](./LICENSE)
