# CLAUDE.md

## Project Overview

Personal Expense Tracker web application. Currently initialized as a minimal starter; features will be implemented incrementally after architecture approval.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Linting:** Oxlint (`npm run lint`)

## Commands

- `npm run dev` — Start local Vite dev server
- `npm run build` — Type-check (`tsc -b`) and build production bundle (`vite build`)
- `npm run lint` — Run Oxlint checks
- `npm run preview` — Preview production build locally

## Planned Folder Structure

```text
src/
├── components/
│   ├── layout/      # App shell, header, and page containers
│   └── ui/          # Reusable presentational primitives (Button, Card, Input, etc.)
├── constants/       # Static configs (categories, currency defaults, storage keys)
├── features/
│   └── expenses/    # Expense domain UI, hooks, and helpers
├── hooks/           # Shared custom React hooks
├── types/           # Shared TypeScript interfaces and domain types
├── utils/           # Pure helpers (formatting, date math, storage wrappers)
├── App.tsx          # Root component
├── main.tsx         # Application entry point
└── index.css        # Tailwind CSS entry and global styles
```

## Coding Conventions

- **TypeScript:** Strict typing everywhere; avoid `any`. Prefer `interface` for object shapes and `type` for unions/aliases. Respect `verbatimModuleSyntax` (`import type` for type-only imports).
- **Components:** Use functional components with explicit prop types. Keep components small, focused, and single-purpose.
- **Styling:** Use Tailwind CSS utility classes directly in JSX; avoid custom CSS files unless defining theme tokens or keyframes in `src/index.css`.
- **State & Logic:** Keep pure calculations, formatting, and persistence logic in `src/utils/` or feature hooks rather than inside UI components.
- **Naming:** `PascalCase` for React components/files (e.g., `ExpenseForm.tsx`), `camelCase` for hooks (`useExpenses.ts`), utilities (`formatCurrency.ts`), and variables, and `UPPER_SNAKE_CASE` for module-level constants.
- **Imports:** Prefer clean relative imports within a feature and shared imports from `components/`, `types/`, `utils/`, `constants/`, and `hooks/`.
