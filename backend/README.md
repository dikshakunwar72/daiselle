# DAISELLE backend

The Django REST Framework API behind the DAISELLE website. It keeps:

- reader accounts and sign-in (JWT access and refresh tokens)
- each reader's journal: shelves, reading progress, favorites, quotes and goals
- DAISELLE reader reviews, shared between every reader
- the TMDB key, so it never reaches the browser (the site asks this server, this server asks TMDB)

## Run it

You need Python 3.12 or newer. From this folder:

```bash
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # macOS / Linux
pip install -r requirements.txt
copy .env.example .env          # or: cp .env.example .env
python manage.py migrate
python manage.py runserver 8000
```

The API is then at http://localhost:8000/api/ (try `/api/health/`).
Then, in `frontend/.env`, set `VITE_API_URL=http://127.0.0.1:8000/api` and restart `npm run dev`. (Use 127.0.0.1, not localhost: on Windows localhost adds a delay to every request.)

To use the admin pages at http://localhost:8000/admin/, create an account for yourself:
`python manage.py createsuperuser`.

## Settings (`backend/.env`)

| Setting | What it does |
| --- | --- |
| `DJANGO_DEBUG` | `true` while developing. Set `false` on a real server. |
| `DJANGO_SECRET_KEY` | Required when debug is off. Make a long random one; never share it. |
| `DATABASE_URL` | Empty uses a local SQLite file (`db.sqlite3`). Set a PostgreSQL address to use PostgreSQL. |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated host names the server answers to. |
| `CORS_ALLOWED_ORIGINS` | Comma-separated website addresses allowed to call the API. |
| `TMDB_TOKEN` | Optional TMDB read access token (or v3 API key) for posters and audience scores. |

### Switching to PostgreSQL

Create a database and user in PostgreSQL, then set for example:

```
DATABASE_URL=postgres://daiselle:your-password@localhost:5432/daiselle
```

and run `python manage.py migrate` again.

## Tests

```bash
python manage.py test tests
```

## API

All addresses start with `/api/`. Signed-in requests send `Authorization: Bearer <access token>`.

| Address | Methods | What it does |
| --- | --- | --- |
| `auth/register/` | POST | Create an account: `{name, email, password}` → `{user, access, refresh}` |
| `auth/token/` | POST | Sign in: `{email, password}` → `{user, access, refresh}` |
| `auth/token/refresh/` | POST | New tokens from a refresh token |
| `auth/logout/` | POST | Cancel a refresh token |
| `auth/me/` | GET, PATCH, DELETE | Your profile; change your name; delete your account and everything in it |
| `journal/` | GET | Your whole journal: `{saved, favorites, quotes, goals}` |
| `journal/shelf/<book id>/` | PUT, DELETE | Save or remove a book on your shelf |
| `journal/favorites/<book id>/` | PUT, DELETE | Add or remove a favorite |
| `journal/quotes/` | POST | Save a quote |
| `journal/quotes/<id>/` | PATCH, DELETE | Change or remove a quote |
| `journal/goals/<year>/` | PUT, DELETE | Set or clear a reading goal |
| `journal/import/` | POST | Add a journal from a backup; only adds what's missing |
| `reviews/book/<book id>/` | GET | Public: a book's reviews, 20 a page, with `summary {count, average}` |
| `reviews/recent/?limit=` | GET | Public: the newest reviews |
| `reviews/mine/` | GET | Your reviews |
| `reviews/mine/<book id>/` | GET, PUT, DELETE | Your review of one book |
| `tmdb/status/` | GET | Public: whether TMDB is connected |
| `tmdb/<movie or tv>/<id>/` | GET | Public: one film or series from TMDB |

Book ids are Open Library work or edition ids, such as `OL66554W`.
