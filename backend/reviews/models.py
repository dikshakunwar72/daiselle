from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from journal.validators import book_id_validator


class Review(models.Model):
    """A review written by a signed-in reader. One per reader per book."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reviews")
    book_id = models.CharField(max_length=16, db_index=True, validators=[book_id_validator])
    book_title = models.CharField(max_length=500)
    book_author = models.CharField(max_length=300, blank=True)
    cover_id = models.PositiveBigIntegerField(null=True, blank=True)
    rating = models.PositiveSmallIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    text = models.TextField(max_length=3000, blank=True)
    spoiler = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ("-created_at",)
        constraints = [models.UniqueConstraint(fields=("user", "book_id"), name="one_review_per_reader_per_book")]

    def __str__(self):
        return f"{self.user} on {self.book_title}: {self.rating}/5"
