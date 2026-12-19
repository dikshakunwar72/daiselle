from django.urls import path

from . import views

urlpatterns = [
    path("", views.JournalView.as_view()),
    path("import/", views.ImportView.as_view()),
    path("shelf/<str:book_id>/", views.ShelfItemView.as_view()),
    path("favorites/<str:book_id>/", views.FavoriteItemView.as_view()),
    path("quotes/", views.QuoteListView.as_view()),
    path("quotes/<uuid:pk>/", views.QuoteItemView.as_view()),
    path("goals/<int:year>/", views.GoalItemView.as_view()),
]
