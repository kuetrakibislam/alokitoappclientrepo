<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Alokito client app

Next.js 16.4 App Router client (React 19.3, TypeScript strict). Use npm; `package-lock.json` is the only lockfile.

## Commands

- `npm run dev` — Turbopack dev server (Turbopack is the default in Next 16).
- `npm run lint` — ESLint flat config. `next lint` no longer exists, and `next build` does **not** lint.
- `npx tsc --noEmit` — typecheck; there is no `typecheck` script.
- `npm run build` — production build; use it to catch Cache Components/prerender errors.
- No test runner is configured.

## Known baseline failure

`npm run lint` currently reports two pre-existing `react-hooks/set-state-in-effect` errors in `src/components/ui/carousel.tsx` and `src/hooks/use-mobile.ts`. Don't assume your change caused them.

## Framework config that changes how you write code

- `next.config.ts` enables `cacheComponents` + `partialPrefetching` (PPR is the default) and `reactCompiler`.
- With Cache Components, uncached `fetch`/`cookies()`/`headers()`/`connection()` outside `<Suspense>` fails the build. Wrap dynamic reads in `<Suspense>`, cache them with `"use cache"`, or use `export const instant = false` only for intentionally blocking routes.
- `params` and `searchParams` are Promises. Use the generated global helpers (`PageProps<"/path">`, `LayoutProps<"/">`, `RouteContext<...>`) without importing them; run `npx next typegen` if they are missing.
- Middleware is `proxy.ts` with an exported `proxy` function, not `middleware.ts`; `proxy` is Node.js-only.
- Tailwind is v4 CSS-first: `src/app/globals.css` uses `@import "tailwindcss"` and `@theme`; there is no `tailwind.config.*`. Tailwind is compiled by the `@tailwindcss/turbopack` loader in `next.config.ts`.

## UI conventions

- `src/components/ui/*` is vendored shadcn "base-nova" code built on `@base-ui/react`, not Radix. Don't add `@radix-ui/*` imports or copy older shadcn/Radix examples.
- Add primitives with `npx shadcn@latest add <name>`; `components.json` pins the `base-nova` style, RSC, and aliases.
- Import `cn` from `@/lib/utils` (or `"cn"`); it is the `cn` package, not local `clsx`/`tailwind-merge`.
- Icons are `lucide-react`. Files in `src/components/ui` are editable project code, not an external dependency.

## Other gotchas

- `@/*` maps to `src/*` (`tsconfig.json`).
- Shiki only highlights languages registered in `src/lib/highlighter.tsx` (`languages` + `aliases`). Add new languages/aliases there. Use `useHighlightedCode` for streaming/incremental highlighting.
- `layout.tsx` exposes Roboto as `--font-roboto-condensed`, and `globals.css` maps `--font-sans` to it. Keep those two names in sync if you change fonts.
- `.env*` is gitignored; no env files are committed.
- The root `README.md` is still the default create-next-app text (e.g. it says `app/page.tsx`); trust `package.json` and `next.config.ts` instead.

## Docs and managed blocks

- Version-matched Next.js docs are bundled at `node_modules/next/dist/docs/`; consult them before using Next APIs that may have changed in v16.
- Keep the `<!-- BEGIN:nextjs-agent-rules -->` block: `next dev` regenerates it. `experimental.agentFeedback` is enabled, so `next dev` may also append a managed feedback block; leave managed blocks intact.
