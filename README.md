# DAISELLE

*Where stories bloom, worlds unfold, and every reader belongs.*

A full-stack global literary discovery platform: books, authors, fictional characters, verified ratings from named sources, community reviews, book-to-screen adaptations, personal reading collections and progress tracking. Built with React, Django REST Framework and PostgreSQL.

DAISELLE is styled as a secret botanical library guarded by five flowers: daisy, sunflower, lavender, lily and tulip.

> **Status:** all planned build steps are done: the React website and the Django REST Framework API.

## Stack

- Website: React 19, Vite, Tailwind CSS v4, React Router, Zustand, Axios
- Server: Django, Django REST Framework, Simple JWT, PostgreSQL (SQLite for local development)

## Folders

```
frontend/   the React website (everything you see)
backend/    the Django REST API (accounts, journals, reviews, TMDB)
```

## Getting started

Start the server (see [backend/README.md](backend/README.md) for details):

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS / Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver 8000
```

Then the website, in a second terminal:

```bash
cd frontend
npm install
cp .env.example .env            # VITE_API_URL points at the server above
npm run dev
```

`npm run dev` is for working on the code: it prepares each file the moment a page asks for it, so pages open more slowly. To use the site at full speed, run `npm start` instead: it builds the finished site and serves it at the same address, http://localhost:5173.

The website also runs on its own: leave `VITE_API_URL` empty and accounts, journals and reviews stay in the reader's browser.

## Putting it online

See [DEPLOY.md](DEPLOY.md): free hosting on Neon (database), Render (server) and Vercel (website), step by step.

## Tests

```bash
cd backend && python manage.py test tests     # the server: accounts, journals, reviews, reports
cd frontend && npm test                       # the website's logic: forms, search, journal sync
cd frontend && npm run test:e2e               # a robot uses the site in Microsoft Edge
```

The browser tests start their own server with an empty database of their own (`backend/e2e.sqlite3`), so real accounts and reviews are never touched. They sign up, keep a journal, write, edit, delete and report reviews, reset a password and open every main page. Book pages come from Open Library, so they need an internet connection.

## Frontend structure

```
frontend/src/
  components/
    botanical/       the five flowers, logo, floral divider
    common/          buttons, theme toggle, modals, states…
    navigation/      navbar, drawer, breadcrumbs
    books/ authors/ characters/ adaptations/
    journal/ reviews/ forms/ subjects/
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
