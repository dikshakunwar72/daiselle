from django.urls import path

from . import views

urlpatterns = [
    path("recent/", views.RecentReviewsView.as_view()),
    path("mine/", views.MyReviewsView.as_view()),
    path("mine/<str:book_id>/", views.MyBookReviewView.as_view()),
    path("book/<str:book_id>/", views.BookReviewsView.as_view()),
    path("<int:pk>/report/", views.ReportReviewView.as_view()),
]
