# DAISELLE

*Where stories bloom, worlds unfold, and every reader belongs.*

DAISELLE is a literary encyclopedia and book-to-screen guide. You can look up books, authors and fictional characters, see which stories became films or series, keep a reading journal, and read reviews from other readers.

It is styled as a secret botanical library guarded by five flowers: daisy, sunflower, lavender, lily and tulip. Every page works in a light and a dark garden.

Every fact on the site comes from a named source. When a source has no rating, review or date for something, DAISELLE says **"Not available"** and never makes one up. See [Where the data comes from](#where-the-data-comes-from).

## What you can do

**Explore books**
- Discover books by genre, mood, shelf, year and language, sorted by how widely they're read or rated
- Open a book to see its covers, editions, subjects, characters, places, Open Library ratings and reader reviews
- Browse authors, fictional characters, genres, biographies, motivation and growth books, and curated collections
- Search everything at once: books (including by ISBN), authors, characters and adaptations
- A literary world map: books by country of origin, and by language

**From page to screen**
- About 2,800 films and series based on books, from Wikidata
- A page for each adaptation, comparing the book with the screen version
- Upcoming adaptations, and a side-by-side comparison page

**Your reading journal**
- Shelves for books you want to read, are reading and have finished, with page progress
- Favorites, saved quotes and a yearly reading goal
- Download a backup of your journal, or restore one

**Readers together**
- Accounts with email sign-in, password change and "Forgot password" by email
- Star ratings and written reviews, with spoilers hidden until a reader asks
- Report a review that breaks the rules: three reports hide it until an admin looks

## Built with

| Part | Tools |
| --- | --- |
| Website (`frontend/`) | React 19, Vite, Tailwind CSS v4, React Router, Zustand, Axios |
| Server (`backend/`) | Django, Django REST Framework, Simple JWT, Argon2 password hashing |
| Database | SQLite on your own computer; PostgreSQL by setting `DATABASE_URL` |
| Tests | Django's test runner, Vitest, Playwright (in Microsoft Edge) |

## Run it on your computer

You need **Python 3.12 or newer** and **Node.js 20.19 or newer**.

### 1. The server

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate            # macOS / Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env              # Windows Command Prompt: copy .env.example .env
python manage.py migrate
python manage.py runserver 8000
```

Check it at http://127.0.0.1:8000/api/health/.

To use the admin pages (for reported reviews) at http://127.0.0.1:8000/admin/, create your own admin account with `python manage.py createsuperuser`.

### 2. The website

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env              # it already points at the server above
npm start
```

Open http://localhost:5173.

- `npm start` builds the finished site and serves it at full speed.
- `npm run dev` is for working on the code: pages update as you edit, but open more slowly.

### Without the server

The website also runs on its own. Leave `VITE_API_URL` empty in `frontend/.env`: accounts, journals and reviews are then kept in the reader's own browser, and reviews aren't shared between readers.

## Settings

Each part reads its settings from a `.env` file that stays on your computer (git ignores it). Copy the matching `.env.example` to start.

**`frontend/.env`**

| Setting | What it does |
| --- | --- |
| `VITE_API_URL` | The server's address, `http://127.0.0.1:8000/api`. Empty runs the site on its own. Use `127.0.0.1`, not `localhost`: on Windows, `localhost` adds a delay to every request. |
| `VITE_TMDB_TOKEN` | Optional, only without the server: a TMDB key for film posters. |

**`backend/.env`**

| Setting | What it does |
| --- | --- |
| `DJANGO_DEBUG` | `true` while developing. |
| `DJANGO_SECRET_KEY` | Required when debug is off. Long and random; never share it. |
| `DATABASE_URL` | Empty uses `db.sqlite3`. A PostgreSQL address (`postgres://user:password@host:5432/name`) uses PostgreSQL. |
| `DJANGO_ALLOWED_HOSTS` | Host names the server answers to. |
| `CORS_ALLOWED_ORIGINS` | Website addresses allowed to call the server. |
| `TMDB_TOKEN` | Optional TMDB key for film posters and audience scores. It stays on the server. |
| `FRONTEND_URL` | The website's address, used in password-reset emails. |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `DEFAULT_FROM_EMAIL` | An email service's SMTP details. Without them, while developing, emails are printed in the server's terminal. |

**Never commit a `.env` file, a password or a key.**

## Tests

```bash
cd backend && python manage.py test tests     # the server: 26 tests
cd frontend && npm test                       # the website's logic: 18 tests
cd frontend && npm run test:e2e               # a robot uses the site in Microsoft Edge: 7 journeys
```

- **Server tests** cover accounts, password reset and change, journals, reviews, reports and the TMDB connection.
- **Website tests** cover password rules, error messages, ISBN search, Discover's searches and how the journal stays in step with the account.
- **Browser tests** sign up and in, keep a journal, check it stays in the account, write, edit, delete and report reviews, reset a password with the real email link, and open every main page. They start their own server with an empty database of their own (`backend/e2e.sqlite3`), so real accounts and reviews are never touched. Book pages come from Open Library, so they need an internet connection.

## Project layout

```
backend/
  accounts/       readers: sign-up, sign-in, tokens, password reset and change
  journal/        shelves, favorites, quotes and reading goals
  reviews/        reviews, reports and the admin tools for them
  screen/         the TMDB connection (the key stays on the server)
  config/         settings and addresses
  tests/

frontend/
  src/
    components/   flowers, buttons, cards, navigation, journal and review pieces
    pages/        one folder per page
    services/     connections to the server, Open Library, Wikidata and TMDB
    store/        what the site remembers: theme, account, shelf, journal
    hooks/  utils/  styles/  data/
    test/         the website's logic tests
  e2e/            the browser tests
  public/data/    the adaptations list
```

[`backend/README.md`](backend/README.md) lists every server address (API endpoint).

## Design

All colours are CSS variables in `frontend/src/styles/index.css`, switching between the light and dark gardens. Components use the named Tailwind colours (`bg-surface`, `text-heading`, `text-ink-soft`, `border-line`, `bg-primary`, `bg-lavender`…) rather than raw colour codes, so everything works in both themes. The typefaces are Cormorant Garamond for headings and DM Sans for text. The site's own Design System page (`/design-system`) shows the colours, type and components together.

## Where the data comes from

| Source | Used for |
| --- | --- |
| [Open Library](https://openlibrary.org) | Books, covers, authors, subjects, editions, ratings and reading-list counts |
| [Wikidata](https://www.wikidata.org) | Characters, screen adaptations, cast and crew, author facts, countries |
| [Wikimedia Commons](https://commons.wikimedia.org) | Character pictures |
| [TMDB](https://www.themoviedb.org) *(optional, needs a key)* | Film posters, summaries and audience scores |
| DAISELLE readers | Ratings and reviews written by signed-in readers |

Ratings and reviews are shown only when a source actually has them, always with the source's name. Goodreads, StoryGraph and LibraryThing don't offer permitted data access, so they appear only as links.

*This product uses the TMDB API but is not endorsed or certified by TMDB.*
