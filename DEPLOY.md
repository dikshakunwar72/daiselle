# Putting DAISELLE online

Three free services, one job each:

| Service | What it holds | Free plan, in short |
| --- | --- | --- |
| [Neon](https://neon.com) | the PostgreSQL database (accounts, journals, reviews) | doesn't expire; sleeps when idle and wakes on the next request |
| [Render](https://render.com) | the server (`backend/`) | sleeps after 15 minutes with no visitors; the next visitor waits about a minute while it wakes |
| [Vercel](https://vercel.com) | the website (`frontend/`) | free for personal, non-commercial projects |

Free plans change; check each site's pricing page if something here doesn't match.

**Never paste a password, database address or key into a chat, an issue or a commit.** They go only into the boxes on these sites.

Sign up to all three with your GitHub account: it's quickest, and Render and Vercel then see the `daiselle` repository straight away.

## 1. The database (Neon)

1. On neon.com, sign up and create a project. Name it `daiselle`. For the region, pick the one closest to where most readers live.
2. On the project dashboard, press **Connect**.
3. Turn **Connection pooling off**, and copy the connection string. It starts with `postgresql://` and ends with `?sslmode=require`.
   Keep it somewhere private for a few minutes (for example a note on your own computer, deleted afterwards).

## 2. The server (Render)

1. On render.com, choose **New → Blueprint**, and pick the `daiselle` repository. Render reads `render.yaml` and shows one service, `daiselle-api`.
2. It asks for a few values:
   - `DATABASE_URL`: the Neon connection string from step 1.
   - `CORS_ALLOWED_ORIGINS` and `FRONTEND_URL`: type `https://daiselle.vercel.app` for now; you'll correct them in step 4.
   - `TMDB_TOKEN`: your TMDB key if you have one, otherwise leave it empty.
   - `EMAIL_...`: leave empty for now (see "Emails" below).
3. Press **Apply**. The first build takes a few minutes. When it says **Live**, open the address it shows (like `https://daiselle-api.onrender.com`) and add `/api/health/` at the end. You should see `{"status": "ok", ...}`.
4. Copy that address (without `/api/health/`).

## 3. The website (Vercel)

1. On vercel.com, choose **Add New → Project**, and import the `daiselle` repository.
2. Set **Root Directory** to `frontend`. Vercel recognises Vite by itself.
3. Under **Environment Variables**, add `VITE_API_URL` with the Render address from step 2 followed by `/api`, for example `https://daiselle-api.onrender.com/api`.
4. Press **Deploy**. When it's done, Vercel shows the website's address, like `https://daiselle.vercel.app` (yours may have extra letters).

## 4. Connect the two

1. Back on Render, open `daiselle-api` → **Environment**.
2. Set `CORS_ALLOWED_ORIGINS` and `FRONTEND_URL` to the exact Vercel address from step 3 (with `https://`, no `/` at the end).
3. Save. Render restarts the server by itself.

Open the website, create an account, save a book and write a review. Done.

## Your admin account

The admin pages (to handle reported reviews) are at your Render address + `/admin/`. Render's free plan has no command line, so make the admin account from your own computer, pointed at the Neon database. In a terminal in the `backend` folder:

```powershell
.venv\Scripts\activate
$env:DATABASE_URL = "the Neon connection string"
python manage.py createsuperuser
```

Then close that terminal, so the address doesn't linger.

## Emails (for "Forgot password")

Until an email service is connected, "Forgot password" tells readers it isn't switched on yet, rather than pretending to send an email. To switch it on, sign up for an email service that offers SMTP (many have a free tier), and on Render set `EMAIL_HOST`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD` and `DEFAULT_FROM_EMAIL` to the values it gives you.

## Updating the site later

Push to `main` on GitHub. Render and Vercel both rebuild by themselves within a few minutes.
