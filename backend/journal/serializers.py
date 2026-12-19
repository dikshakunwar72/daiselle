from django.utils import timezone
from rest_framework import serializers

from .models import Favorite, Goal, Quote, ShelfEntry

# Field names match the website's own stores (camelCase).


class ShelfEntrySerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="book_id", read_only=True)
    coverId = serializers.IntegerField(source="cover_id", allow_null=True, required=False)
    pageCount = serializers.IntegerField(source="page_count", allow_null=True, required=False, min_value=1, max_value=100000)
    currentPage = serializers.IntegerField(source="current_page", required=False, min_value=0, max_value=100000)
    savedAt = serializers.DateTimeField(source="saved_at", required=False)
    startedAt = serializers.DateTimeField(source="started_at", allow_null=True, required=False)
    finishedAt = serializers.DateTimeField(source="finished_at", allow_null=True, required=False)
    authors = serializers.ListField(child=serializers.CharField(max_length=300), max_length=20, required=False)

    class Meta:
        model = ShelfEntry
        fields = ("id", "title", "authors", "coverId", "status", "pageCount", "currentPage", "savedAt", "startedAt", "finishedAt")

    def validate(self, data):
        page_count = data.get("page_count", getattr(self.instance, "page_count", None))
        if page_count and data.get("current_page", 0) > page_count:
            data["current_page"] = page_count
        data.setdefault("saved_at", getattr(self.instance, "saved_at", None) or timezone.now())
        return data


class FavoriteSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source="book_id", read_only=True)
    coverId = serializers.IntegerField(source="cover_id", allow_null=True, required=False)
    addedAt = serializers.DateTimeField(source="added_at", required=False)
    authors = serializers.ListField(child=serializers.CharField(max_length=300), max_length=20, required=False)

    class Meta:
        model = Favorite
        fields = ("id", "title", "authors", "coverId", "addedAt")

    def validate(self, data):
        data.setdefault("added_at", getattr(self.instance, "added_at", None) or timezone.now())
        return data


class QuoteSerializer(serializers.ModelSerializer):
    id = serializers.UUIDField(required=False)
    bookTitle = serializers.CharField(source="book_title", max_length=500, required=False, allow_blank=True)
    bookId = serializers.CharField(source="book_id", max_length=16, required=False, allow_null=True, allow_blank=True)
    createdAt = serializers.DateTimeField(source="created_at", required=False)

    class Meta:
        model = Quote
        fields = ("id", "text", "bookTitle", "author", "bookId", "page", "note", "createdAt")

    def validate_text(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Write the line you want to keep.")
        return value

    def validate_bookId(self, value):
        return value or None

    def validate(self, data):
        data.setdefault("created_at", getattr(self.instance, "created_at", None) or timezone.now())
        return data


class GoalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Goal
        fields = ("year", "books")


def journal_for(user):
    """The whole journal in the shape the website keeps it."""
    return {
        "saved": {e.book_id: ShelfEntrySerializer(e).data for e in ShelfEntry.objects.filter(user=user)},
        "favorites": {f.book_id: FavoriteSerializer(f).data for f in Favorite.objects.filter(user=user)},
        "quotes": QuoteSerializer(Quote.objects.filter(user=user), many=True).data,
        "goals": {str(g.year): g.books for g in Goal.objects.filter(user=user)},
    }
