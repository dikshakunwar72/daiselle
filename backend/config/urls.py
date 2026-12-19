from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health(request):
    return JsonResponse({"status": "ok", "service": "DAISELLE API"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", health),
    path("api/auth/", include("accounts.urls")),
    path("api/journal/", include("journal.urls")),
    path("api/reviews/", include("reviews.urls")),
    path("api/tmdb/", include("screen.urls")),
]
