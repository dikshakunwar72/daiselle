"""
TMDB, behind the server: the website asks DAISELLE, DAISELLE asks TMDB with
its own key. The key never reaches the browser.
"""

import json
import urllib.error
import urllib.request

from django.conf import settings
from django.core.cache import cache
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

API = "https://api.themoviedb.org/3"
IMAGES = "https://image.tmdb.org/t/p"
DAY = 60 * 60 * 24
SOURCE = {
    "name": "TMDB",
    "url": "https://www.themoviedb.org",
    "notice": "This website uses the TMDB API but is not endorsed, certified or otherwise approved by TMDB.",
}


def image(path, size="w342"):
    return f"{IMAGES}/{size}{path}" if path else None


def fetch(kind, tmdb_id):
    token = settings.TMDB_TOKEN
    url = f"{API}/{kind}/{tmdb_id}"
    headers = {"Accept": "application/json"}
    if token.startswith("eyJ"):  # read access token
        headers["Authorization"] = f"Bearer {token}"
    else:  # v3 API key
        url += f"?api_key={token}"
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=10) as r:
        return json.load(r)


def shape(kind, tmdb_id, d):
    votes = d.get("vote_count") or 0
    return {
        "title": d.get("title") or d.get("name"),
        "tagline": d.get("tagline") or None,
        "overview": d.get("overview") or None,
        "poster": image(d.get("poster_path")),
        "posterLarge": image(d.get("poster_path"), "w500"),
        "backdrop": image(d.get("backdrop_path"), "w1280"),
        "releaseDate": d.get("release_date") or d.get("first_air_date") or None,
        "runtime": d.get("runtime") or (d.get("episode_run_time") or [None])[0],
        "seasons": d.get("number_of_seasons"),
        "genres": [g["name"] for g in d.get("genres") or []],
        # TMDB users' score out of 10, shown only with enough votes to mean something
        "rating": {"source": "TMDB", "average": d["vote_average"], "scale": 10, "count": votes}
        if votes >= 20 and d.get("vote_average")
        else None,
        "url": f"{SOURCE['url']}/{kind}/{tmdb_id}",
    }


class TmdbStatusView(APIView):
    permission_classes = (permissions.AllowAny,)

    def get(self, request):
        return Response({"enabled": bool(settings.TMDB_TOKEN), **SOURCE})


class TmdbTitleView(APIView):
    permission_classes = (permissions.AllowAny,)

    def get(self, request, kind, tmdb_id):
        if kind not in ("movie", "tv"):
            return Response({"detail": "Unknown kind."}, status=status.HTTP_404_NOT_FOUND)
        if not settings.TMDB_TOKEN:
            return Response({"detail": "TMDB isn’t connected on this server."}, status=status.HTTP_404_NOT_FOUND)
        key = f"tmdb:{kind}:{tmdb_id}"
        data = cache.get(key)
        if data is None:
            try:
                data = shape(kind, tmdb_id, fetch(kind, tmdb_id))
            except urllib.error.HTTPError as e:
                code = status.HTTP_404_NOT_FOUND if e.code == 404 else status.HTTP_502_BAD_GATEWAY
                return Response({"detail": "TMDB didn’t return this title."}, status=code)
            except (urllib.error.URLError, TimeoutError, ValueError):
                return Response({"detail": "TMDB couldn’t be reached."}, status=status.HTTP_502_BAD_GATEWAY)
            cache.set(key, data, DAY)
        return Response(data)
