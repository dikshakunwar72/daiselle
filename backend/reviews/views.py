from django.db.models import Avg, Count
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from journal.views import checked_book_id

from .models import Review, ReviewReport
from .serializers import ReportSerializer, ReviewSerializer


class BookReviewsView(generics.ListAPIView):
    """Public: every review of one book, newest first, with the count and average."""

    serializer_class = ReviewSerializer
    permission_classes = (permissions.AllowAny,)

    def get_queryset(self):
        return Review.objects.filter(book_id=self.kwargs["book_id"], hidden=False).select_related("user")

    def list(self, request, *args, **kwargs):
        response = super().list(request, *args, **kwargs)
        summary = self.get_queryset().aggregate(count=Count("id"), average=Avg("rating"))
        response.data["summary"] = {"count": summary["count"], "average": summary["average"]}
        return response


class RecentReviewsView(generics.ListAPIView):
    """Public: the latest reviews across all books."""

    serializer_class = ReviewSerializer
    permission_classes = (permissions.AllowAny,)
    pagination_class = None

    def get_queryset(self):
        try:
            limit = min(max(int(self.request.query_params.get("limit", 6)), 1), 24)
        except ValueError:
            limit = 6
        return Review.objects.filter(hidden=False).select_related("user")[:limit]


class MyReviewsView(generics.ListAPIView):
    serializer_class = ReviewSerializer
    pagination_class = None

    def get_queryset(self):
        return Review.objects.filter(user=self.request.user).select_related("user")


class MyBookReviewView(APIView):
    """GET reads the signed-in reader's review of a book, PUT writes or updates it, DELETE removes it."""

    throttle_scope = "reviews"

    def get_throttles(self):
        # reading your own review isn't limited; writing is
        return super().get_throttles() if self.request.method == "PUT" else []

    def get(self, request, book_id):
        review = Review.objects.filter(user=request.user, book_id=book_id).select_related("user").first()
        if not review:
            return Response({"detail": "You haven’t reviewed this book yet."}, status=status.HTTP_404_NOT_FOUND)
        return Response(ReviewSerializer(review).data)

    def put(self, request, book_id):
        book_id = checked_book_id(book_id)
        review = Review.objects.filter(user=request.user, book_id=book_id).first()
        serializer = ReviewSerializer(review, data=request.data, partial=review is not None)
        serializer.is_valid(raise_exception=True)
        extra = {"updated_at": timezone.now()} if review else {}
        serializer.save(user=request.user, book_id=book_id, **extra)
        return Response(serializer.data, status=status.HTTP_200_OK if review else status.HTTP_201_CREATED)

    def delete(self, request, book_id):
        Review.objects.filter(user=request.user, book_id=book_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ReportReviewView(APIView):
    """A signed-in reader reports someone else's review. Reporting twice changes nothing."""

    throttle_scope = "reports"

    def post(self, request, pk):
        review = Review.objects.filter(pk=pk, hidden=False).first()
        if not review:
            return Response({"detail": "That review isn’t available any more."}, status=status.HTTP_404_NOT_FOUND)
        if review.user_id == request.user.id:
            return Response({"detail": "You can’t report your own review."}, status=status.HTTP_400_BAD_REQUEST)
        serializer = ReportSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        _, created = ReviewReport.objects.get_or_create(review=review, reporter=request.user, defaults=serializer.validated_data)
        open_reports = review.reports.filter(resolved=False).count()
        if open_reports >= ReviewReport.HIDE_AFTER:
            Review.objects.filter(pk=review.pk).update(hidden=True)
        return Response(status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
