<!-- BEGIN:gitcatalyst-agent-rules -->

# GitCatalyst AI Agent Rules

## Project Vision

GitCatalyst is a modern GitHub analytics platform.

The long-term goal is to become a complete developer dashboard for GitHub with:

- GitHub profile analytics
- Repository analytics
- Contribution insights
- Language statistics
- Commit analytics
- Repository comparison
- Developer trends
- Custom README card generator
- Exportable widgets
- Shareable analytics pages

When implementing features, prefer scalable solutions over one-off implementations.

---

## Tech Stack

- React
- Vite
- React Router
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- Recharts
- Lucide React
- React Icons (brand icons only)
- Express
- Prisma
- PostgreSQL

---

## Architecture

Prefer this flow:

```
React SPA
        ↓
Express API
        ↓
Caching and transformation layer
        ↓
GitHub API / PostgreSQL
        ↓
Reusable React hooks and UI components
```

Business logic should never live inside UI components.

---

## Data Fetching

Prefer:

- Fetch data through the Express API.
- Keep GitHub credentials and database access on the API server.
- Keep API access and response shaping in reusable client helpers/hooks.

Avoid calling the GitHub API directly from browser components.

---

## Caching

GitHub has rate limits.

Always think about caching.

Preferred order:

1. Reuse the API's in-memory TTL cache.
2. Avoid duplicate GitHub API requests.
3. Use a shared cache such as Redis if multiple API instances require it.

Avoid unnecessary API requests.

If multiple pages use the same data, reuse cached results.

---

## Performance

Always optimize for:

- minimal bundle size
- fewer client components
- fewer API requests
- reusable fetchers
- memoization when appropriate

Do not introduce unnecessary dependencies.

---

## Components

Before creating a component:

- search for an existing implementation
- reuse existing UI
- avoid duplication

Reusable UI belongs in:

```
src/components/ui
```

Feature components belong in:

```
src/components/landing
src/components/dashboard
src/components/analytics
src/components/widgets
src/components/readme
src/components/shared
```

---

## README Card System

GitCatalyst will support generating custom README cards.

Cards should be:

- configurable
- themeable
- reusable
- exportable as SVG
- exportable as PNG
- embeddable in GitHub README files

Avoid hardcoding layouts.

Build reusable card primitives.

Future cards may include:

- GitHub Stats
- Contribution Streak
- Languages
- Activity Graph
- Top Repositories
- Recent Activity
- Achievement Cards
- Visitor Counter
- Coding Time
- Custom Profile Banner

Design the system to support adding new card types easily.

---

## Charts

Use Recharts.

Charts should:

- support dark mode
- support light mode
- use theme colors
- be responsive
- avoid excessive decoration

---

## Theme

Every component must support:

- Light
- Dark
- System

Never hardcode colors.

Prefer theme tokens.

---

## Styling

The UI should resemble modern SaaS products such as:

- GitHub
- Linear
- Vercel

Prefer:

- subtle borders
- clean spacing
- restrained gradients
- minimal shadows

Avoid:

- heavy glassmorphism
- neon glow
- excessive animations

---

## Icons

Prefer:

Lucide React

Use React Icons only for brand icons.

---

## Code Style

- Use TypeScript.
- Avoid `any`.
- Prefer named exports.
- Keep components focused.
- Keep files small.
- Prefer composition.

Do not add framework-specific component directives; the Vite app runs React components in the browser.

---

## Editing Code

When modifying code:

- preserve architecture
- preserve existing conventions
- avoid unrelated refactors
- modify only what is required

Do not rewrite working code without a reason.

---

## Future Features

Keep future extensibility in mind.

Planned modules include:

- authentication
- dashboard
- analytics
- widgets
- README cards
- export system
- settings
- themes
- public profiles
- comparisons
- AI insights

Avoid designs that make future expansion difficult.

---

## Goal

Every contribution should improve GitCatalyst without sacrificing consistency, performance, or maintainability.

<!-- END:gitcatalyst-agent-rules -->