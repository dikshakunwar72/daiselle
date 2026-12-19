from rest_framework import serializers

from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    """Shaped like the website's review objects. Only the reader's chosen name is public."""

    id = serializers.CharField(read_only=True)
    bookId = serializers.CharField(source="book_id", read_only=True)
    bookTitle = serializers.CharField(source="book_title", max_length=500)
    bookAuthor = serializers.CharField(source="book_author", max_length=300, required=False, allow_blank=True, allow_null=True)
    coverId = serializers.IntegerField(source="cover_id", required=False, allow_null=True)
    userId = serializers.CharField(source="user_id", read_only=True)
    userName = serializers.CharField(source="user.name", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    class Meta:
        model = Review
        fields = ("id", "bookId", "bookTitle", "bookAuthor", "coverId", "userId", "userName", "rating", "text", "spoiler", "createdAt", "updatedAt")

    def validate_bookAuthor(self, value):
        return value or ""

    def validate_text(self, value):
        return value.strip()
