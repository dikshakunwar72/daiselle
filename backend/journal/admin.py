from django.contrib import admin

from .models import Favorite, Goal, Quote, ShelfEntry


@admin.register(ShelfEntry)
class ShelfEntryAdmin(admin.ModelAdmin):
    list_display = ("title", "user", "status", "saved_at")
    list_filter = ("status",)
    search_fields = ("title", "user__email")


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ("title", "user", "added_at")
    search_fields = ("title", "user__email")


@admin.register(Quote)
class QuoteAdmin(admin.ModelAdmin):
    list_display = ("text", "book_title", "user", "created_at")
    search_fields = ("text", "book_title", "user__email")


@admin.register(Goal)
class GoalAdmin(admin.ModelAdmin):
    list_display = ("user", "year", "books")
