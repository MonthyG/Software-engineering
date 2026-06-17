# StudySync — Plan smarter. Study calmer.

A production-ready smart academic planner built with Next.js 14, TypeScript, and Tailwind CSS. All data lives in localStorage — no backend, no account required.

## Features

- **Intelligent Auto-Scheduler** — greedy algorithm fills your working hours with the highest-priority tasks, respecting deadlines and daily study limits
<!-- - **Six-State Task Lifecycle** — To Do → Scheduled → In Progress → Completed, with auto Overdue detection and one-click Rscheduling -->
- **Kanban Board** — drag-and-drop across all six columns with dnd-kit
- **Month Calendar** — visualise tasks and scheduled sessions by day
- **Progress Analytics** — 28-day heatmap, completion donut, subject bar chart, activity log, and streak counter
- **Subject Notes** — rich-text notes per subject with slash-command insertion (`/heading`, `/todo`, `/code`, etc.)
- **Cmd+K Command Palette** — global search and quick navigation
- **Dark mode** — prefers-color-scheme + manual toggle
- **Demo data** — 20 seeded tasks across 4 subjects loaded on first visit
- **Export / Import JSON** — full data backup and restore
- **Accessible** — WCAG AA, keyboard navigation, focus rings, ARIA labels

## Tech Stack

| Tool | Purpose |
|------|---------|
| Next.js 14 (App Router) | Framework + routing |
| TypeScript (strict) | Type safety |
| Tailwind CSS + shadcn/ui | Styling + accessible primitives |
| Zustand + persist | State + localStorage |
| dnd-kit | Drag and drop |
| date-fns | Date manipulation |
| Recharts | Charts (lazy-loaded) |
| react-hook-form + zod | Forms + validation |
| sonner | Toast notifications |
| cmdk | Command palette |
| next-themes | Dark mode |
| Vitest | Unit tests |

## Quick Start

```bash
# Clone / copy the project
cd studysync

# Install dependencies
npm install

# Start dev server
npm run dev
# → http://localhost:3000
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Production server |
| `npm test` | Run Vitest unit tests |
| `npm run lint` | ESLint |

## Project Structure

```
studysync/
├── app/
│   ├── (marketing)/page.tsx    # Landing page at /
│   └── (app)/
│       ├── layout.tsx          # Sidebar layout
│       ├── dashboard/          # Today view + stats
│       ├── tasks/              # Kanban board
│       ├── calendar/           # Month calendar
│       ├── planner/            # Auto-schedule generator
│       ├── progress/           # Charts + activity log
│       ├── subjects/           # Subject list + detail
│       └── settings/           # Preferences
├── components/
│   ├── ui/                     # shadcn primitives
│   ├── sidebar/                # Collapsible navigation
│   ├── task-board/             # Kanban components
│   └── command-palette.tsx     # Cmd+K palette
├── lib/
│   ├── store/index.ts          # Zustand store (persist)
│   ├── algorithms/
│   │   ├── prioritization.ts   # Priority score function
│   │   └── scheduler.ts        # Greedy scheduler
│   ├── seed.ts                 # Demo data (20 tasks, 4 subjects)
│   └── utils.ts                # Helpers
├── types/index.ts              # All TypeScript types
└── tests/scheduler.test.ts     # Vitest unit tests
```

## Priority Algorithm

```
priorityScore(task) =
  urgencyWeight    × (1 / max(1, daysUntilDeadline))
+ difficultyWeight × (task.difficulty / 5)
+ importanceWeight × manualPriorityValue
```

Defaults: urgency=0.5, difficulty=0.3, importance=0.2. Configurable in Settings.

## Task State Machine

```
To Do ──────┬──→ Scheduled ──→ In Progress ──→ Completed ──→ (Reopen) To Do
            │         │               │
            │         └──→ Overdue ───┘
            │         │
            └─────────┴──→ Rescheduled ──→ Scheduled / In Progress / Completed
```

## LocalStorage

All data is stored under `studysync-v1` using Zustand's persist middleware.
Use Settings → Export JSON to back up your data, and Import JSON to restore.

## Deployment

```bash
npm run build
# Deploy the .next/ folder to Vercel, Netlify, or any Node host
```

The app works as a standard Next.js app. No environment variables required.

## Screenshots

| Page | Description |
|------|-------------|
| `/` | Landing page with hero, features, CTA |
| `/dashboard` | Today's tasks, streak, overdue alerts |
| `/tasks` | Six-column Kanban board with drag-and-drop |
| `/calendar` | Month view with day detail panel |
| `/planner` | Auto-scheduler with priority preview |
| `/progress` | Heatmap, donut chart, subject hours, activity log |
| `/subjects` | Subject cards with icons and colours |
| `/settings` | Profile, schedule prefs, weights, data export |

## License

MIT
