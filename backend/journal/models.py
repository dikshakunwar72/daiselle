import uuid

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from .validators import book_id_validator


class BookSnapshot(models.Model):
    """What the reader saw when they saved a book, so lists show without asking Open Library."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    book_id = models.CharField(max_length=16, validators=[book_id_validator])
    title = models.CharField(max_length=500)
    authors = models.JSONField(default=list, blank=True)
    cover_id = models.PositiveBigIntegerField(null=True, blank=True)

    class Meta:
        abstract = True


class ShelfEntry(BookSnapshot):
    class Status(models.TextChoices):
        WANT = "want", "Want to read"
        READING = "reading", "Reading"
        FINISHED = "finished", "Finished"

    status = models.CharField(max_length=10, choices=Status.choices, default=Status.WANT)
    page_count = models.PositiveIntegerField(null=True, blank=True)
    current_page = models.PositiveIntegerField(default=0)
    saved_at = models.DateTimeField()
    started_at = models.DateTimeField(null=True, blank=True)
    finished_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=("user", "book_id"), name="one_shelf_entry_per_book")]
        verbose_name_plural = "shelf entries"


class Favorite(BookSnapshot):
    added_at = models.DateTimeField()

    class Meta:
        constraints = [models.UniqueConstraint(fields=("user", "book_id"), name="one_favorite_per_book")]


class Quote(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="quotes")
    text = models.TextField(max_length=1200)
    book_title = models.CharField(max_length=500, blank=True)
    author = models.CharField(max_length=300, blank=True)
    book_id = models.CharField(max_length=16, blank=True, null=True, validators=[book_id_validator])
    page = models.CharField(max_length=8, blank=True)
    note = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField()

    class Meta:
        ordering = ("-created_at",)


class Goal(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="goals")
    year = models.PositiveSmallIntegerField(validators=[MinValueValidator(1900), MaxValueValidator(2200)])
    books = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(1000)])

    class Meta:
        constraints = [models.UniqueConstraint(fields=("user", "year"), name="one_goal_per_year")]
