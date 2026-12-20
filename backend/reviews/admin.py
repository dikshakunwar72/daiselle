from django.contrib import admin, messages
from django.db.models import Count, Q

from .models import Review, ReviewReport


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("book_title", "user", "rating", "spoiler", "hidden", "open_reports", "created_at")
    list_filter = ("hidden", "rating", "spoiler")
    search_fields = ("book_title", "text", "user__email", "user__name")
    actions = ("hide", "show")

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(_open=Count("reports", filter=Q(reports__resolved=False)))

    @admin.display(description="open reports", ordering="_open")
    def open_reports(self, obj):
        return obj._open

    @admin.action(description="Hide from other readers")
    def hide(self, request, queryset):
        self.message_user(request, f"{queryset.update(hidden=True)} review(s) hidden.")

    @admin.action(description="Show again (and mark their reports dealt with)")
    def show(self, request, queryset):
        ReviewReport.objects.filter(review__in=queryset).update(resolved=True)
        self.message_user(request, f"{queryset.update(hidden=False)} review(s) shown again.")


@admin.register(ReviewReport)
class ReviewReportAdmin(admin.ModelAdmin):
    list_display = ("review_text", "reason", "note", "reporter", "review_hidden", "resolved", "created_at")
    list_filter = ("resolved", "reason")
    search_fields = ("review__text", "review__book_title", "note", "reporter__email")
    list_select_related = ("review", "reporter")
    actions = ("hide_reviews", "delete_reviews", "dismiss")

    @admin.display(description="review")
    def review_text(self, obj):
        text = obj.review.text or "(stars only)"
        return f"{obj.review.book_title}: {text[:80]}"

    @admin.display(description="hidden", boolean=True)
    def review_hidden(self, obj):
        return obj.review.hidden

    @admin.action(description="Hide the reported reviews")
    def hide_reviews(self, request, queryset):
        count = Review.objects.filter(reports__in=queryset).distinct().update(hidden=True)
        queryset.update(resolved=True)
        self.message_user(request, f"{count} review(s) hidden.")

    @admin.action(description="Delete the reported reviews")
    def delete_reviews(self, request, queryset):
        count, _ = Review.objects.filter(pk__in=queryset.values("review_id")).delete()
        self.message_user(request, f"Reviews deleted ({count} records including their reports).", messages.WARNING)

    @admin.action(description="Dismiss: the review is fine (shows it again)")
    def dismiss(self, request, queryset):
        Review.objects.filter(pk__in=queryset.values("review_id")).update(hidden=False)
        queryset.update(resolved=True)
        self.message_user(request, "Reports dismissed.")
