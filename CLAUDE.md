# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault: an online platform for playing games and competing for the highest score. Currently a fresh Create Next App scaffold (`app/page.tsx` is still the template page).

Development follows Spec Driven Design using the `/spec` and `/spec-impl` skills from https://github.com/Klerith/fernando-skills (install: `npx skills@latest add Klerith/fernando-skills`). Write a spec before implementing a feature.

No test runner is configured yet.

## skills

Use always frontend/design skills to make UI

## Stack and non-default config

- Next.js 16.5 (App Router, `app/`), React 19.3, TypeScript strict, Tailwind CSS 4.
- This Next.js version differs from training data: read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code (see AGENTS.md).
- `next.config.ts` enables `cacheComponents` and `partialPrefetching`. Data fetching and caching must follow the Cache Components model (`"use cache"`, Suspense boundaries), not the older `fetch` cache / route segment config.
- Tailwind is wired through a Turbopack loader (`@tailwindcss/turbopack` rule for `*.css` in `next.config.ts`), not PostCSS. There is no `postcss.config` or `tailwind.config`; theme tokens live in `app/globals.css` under `@theme inline`.
- Route prop types use Next's generated global helpers (e.g. `LayoutProps<"/">`, `PageProps<...>`), typed from `.next/types`.
- Path alias `@/*` maps to the repo root.

## Playwright

Save all Playwright screenshots in `.playwright-screenshots/`. When passing `filename` to `browser_take_screenshot`, prefix it with that directory (e.g. `.playwright-screenshots/home.png`).
