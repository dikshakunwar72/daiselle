from django.urls import path

from . import views

urlpatterns = [
    path("status/", views.TmdbStatusView.as_view()),
    path("<str:kind>/<int:tmdb_id>/", views.TmdbTitleView.as_view()),
]
