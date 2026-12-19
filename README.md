# DAISELLE

*Where stories bloom, worlds unfold, and every reader belongs.*

A full-stack global literary discovery platform: books, authors, fictional characters, verified ratings from named sources, community reviews, book-to-screen adaptations, personal reading collections and progress tracking. Built with React, Django REST Framework and PostgreSQL.

DAISELLE is styled as a secret botanical library guarded by five flowers: daisy, sunflower, lavender, lily and tulip.

> **Status:** in progress. The React frontend is being built step by step. The Django REST Framework + PostgreSQL backend is planned.

## Stack

React 19 · Vite · Tailwind CSS v4 · React Router · Zustand · Axios

The Django REST Framework + PostgreSQL + JWT backend comes later.

## Folders

```
frontend/   the React website (everything you see)
backend/    the Django REST API (planned)
```

## Getting started

```bash
cd frontend
npm install
cp .env.example .env   # optional for now
npm run dev
```

## Frontend structure

```
frontend/src/
  assets/            static images
  components/
    botanical/       the five flowers, logo, floral divider
    common/          buttons, theme toggle, modals, states…
    navigation/      navbar, drawer, breadcrumbs
    books/ authors/ characters/ adaptations/ reading/
  pages/             one folder per page
  layouts/           RootLayout (app shell)
  router/            route table
  services/          Axios clients (Django API, Open Library, …)
  store/             Zustand stores (theme, auth, journal…)
  hooks/  utils/  styles/
```

## Design tokens

All colours are CSS variables in `frontend/src/styles/index.css` that switch between light and dark themes. Use the semantic Tailwind utilities (`bg-surface`, `text-heading`, `text-ink-soft`, `border-line`, `bg-primary`, `bg-lavender`…), not raw hex values, so every component works in both themes automatically.

## Data integrity

DAISELLE only shows ratings, reviews, covers, cast and release data when they come from a verified source, and it always names that source. When the data doesn't exist, the UI shows **"Not available"**. Nothing is invented to fill a page.

| Source | Used for |
|---|---|
| Open Library | Books, covers, authors, subjects, ratings and reading-list counts |
| Wikidata | Characters, screen adaptations, cast and crew, author facts, countries |
| Wikimedia Commons | Character pictures |
| TMDB *(optional, needs a key)* | Film posters, summaries and audience ratings |
| DAISELLE community | Ratings and reviews from registered users |

Goodreads, StoryGraph and LibraryThing don't offer permitted data access, so they appear only as outbound links.
