# CS StudyStack

A full-stack Next.js + TypeScript rebuild of the CS Learning Resource Portal: a place where computer
science students find, rate and share free learning resources, checked by admins before they go live.

**Course:** CSE 0610 3250 (3Y2S) · **Group 05** · Shahjalal University of Science and Technology

| Member | Module |
|---|---|
| MD Sahariaj Hosen (2022331074) | Foundation, authentication & security, admin user management |
| Neelima Mustak Richi (2022331078) | Resources, search, submission, categories & topics + Collections |
| Pritom Roy (2022331044) | Student dashboard, bookmarks, notifications + Progress tracker |
| Mahi A Rashed Mashfik (2022331062) | Moderation, resource details, reviews, reports + Leaderboard & badges |

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 4 · Prisma 7 with
`@prisma/adapter-pg` · PostgreSQL on Neon · Auth.js v5 (email + password) · argon2 · zod ·
lucide-react · motion · sonner

## Getting started

```bash
git clone https://github.com/sahariajf/cs-studystack.git
cd cs-studystack
npm install            # also runs `prisma generate`
cp .env.example .env   # then fill in the values (ask Sahariaj for the Neon URLs)
npm run dev            # http://localhost:3000
```

Useful scripts:

| Script | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (run before opening a PR) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript checks |
| `npm run format` | Format all files with Prettier |
| `npm run db:migrate -- --name <what-changed>` | Create + apply a migration after editing `prisma/schema.prisma` |
| `npm run db:seed` | Load starter data (admin + demo student from `.env`, categories, topics, badges) |
| `npm run db:studio` | Browse the database in Prisma Studio |

> The Neon database is shared. Only one person should run a migration at a time, and the
> migration folder must be committed together with the schema change.

## Project structure

```
src/
├── app/
│   ├── (auth)/          login, register (+ their server actions)
│   ├── (site)/          public + student pages: top bar, mobile bottom bar, footer
│   ├── (admin)/admin/   admin panel with its own dark sidebar
│   └── api/             route handlers = controllers (return ok() / fail())
├── server/              server-only code
│   ├── dao/             data access: an interface + a Prisma implementation per aggregate
│   ├── services/        business rules (throw AppError for expected failures)
│   ├── auth/session.ts  getCurrentUser(), requireUser(), requireAdmin(), authorizeApi()
│   ├── db.ts            the one Prisma client
│   └── handle-error.ts  turns any error in a route into the standard response
├── lib/                 code shared by server and browser (zod schemas, apiFetch, cn)
├── components/          shared UI (ui/, layout/, brand/)
├── auth.ts, auth.config.ts   Auth.js setup
└── proxy.ts             fast login redirects (Next 16's replacement for middleware)
prisma/                  schema.prisma, migrations/, seed.ts
```

## Team rules

1. **Layers:** route handler / server action → service → DAO → database. Never skip a layer:
   no Prisma calls in routes or pages-with-logic, no business rules in DAOs.
2. **Validate input with zod** at the boundary (`src/lib/validation/…`).
3. **API responses** always use `ok(data)` / `fail(message, status)` from `@/lib/api-response`,
   shape `{ success, data }` or `{ success, error }`. In client components call the API with
   `apiFetch()` from `@/lib/api-client`, never raw `fetch`.
4. **Auth:** the logged-in user always comes from the server session, never from a header or
   localStorage.
   - Pages / server actions: `const user = await requireUser()` or `await requireAdmin()`
   - API routes: `const { user, response } = await authorizeApi({ admin: true }); if (!user) return response;`
5. **Colours:** only the palette classes from `src/app/globals.css`, e.g. `bg-canvas`,
   `bg-surface`, `bg-primary`, `hover:bg-primary-hover`, `text-text-main`, `text-text-muted`,
   `border-line`, `bg-primary-soft`, `bg-sage`, and the status colours `bg-approved`,
   `bg-pending`, `bg-rejected` (+ `-soft` versions). No raw hex codes or default Tailwind colours.
6. **UI building blocks:** `Button` / `buttonClasses`, `Field`, `PasswordField`, `SubmitButton`,
   `FormMessage` (`src/components/ui`). Icons from `lucide-react`.
7. **Git:** never commit to `main`. Branch `feature/<name>` → Pull Request → one teammate reviews
   → merge. Commit under your own name (commits are evidence in the progress reports).
   Never commit `.env`.

## Accounts for local testing

`npm run db:seed` creates two demo accounts (values from `.env`):

| Role | Email | Password |
|---|---|---|
| Admin | `admin@studystack.test` | `admin123` |
| Student | `student@studystack.test` | `student123` |

These passwords are deliberately easy because this is a demo project. Change them in `.env` and
re-run the seed before the site is public. New users can also register at `/register`.
