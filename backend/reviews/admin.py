from django.contrib import admin

from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("book_title", "user", "rating", "spoiler", "created_at")
    list_filter = ("rating", "spoiler")
    search_fields = ("book_title", "text", "user__email", "user__name")
