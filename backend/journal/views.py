from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Favorite, Goal, Quote, ShelfEntry
from .serializers import FavoriteSerializer, GoalSerializer, QuoteSerializer, ShelfEntrySerializer, journal_for
from .validators import book_id_validator

MAX_IMPORT = 5000


def checked_book_id(book_id):
    try:
        book_id_validator(book_id)
    except Exception as e:
        raise ValidationError({"id": "Not an Open Library book id."}) from e
    return book_id


class JournalView(APIView):
    """GET the whole journal in one go."""

    def get(self, request):
        return Response(journal_for(request.user))


class BookItemView(APIView):
    """PUT saves (creates or updates) one book; DELETE removes it."""

    model = None
    serializer_class = None

    def put(self, request, book_id):
        book_id = checked_book_id(book_id)
        instance = self.model.objects.filter(user=request.user, book_id=book_id).first()
        serializer = self.serializer_class(instance, data=request.data, partial=instance is not None)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user, book_id=book_id)
        return Response(serializer.data, status=status.HTTP_200_OK if instance else status.HTTP_201_CREATED)

    def delete(self, request, book_id):
        self.model.objects.filter(user=request.user, book_id=book_id).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ShelfItemView(BookItemView):
    model = ShelfEntry
    serializer_class = ShelfEntrySerializer


class FavoriteItemView(BookItemView):
    model = Favorite
    serializer_class = FavoriteSerializer


class QuoteListView(APIView):
    def post(self, request):
        serializer = QuoteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if serializer.validated_data.get("id") and Quote.objects.filter(pk=serializer.validated_data["id"]).exists():
            raise ValidationError({"id": "A quote with this id already exists."})
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class QuoteItemView(APIView):
    def patch(self, request, pk):
        quote = get_object_or_404(Quote, pk=pk, user=request.user)
        serializer = QuoteSerializer(quote, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)

    def delete(self, request, pk):
        Quote.objects.filter(pk=pk, user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class GoalItemView(APIView):
    def put(self, request, year):
        serializer = GoalSerializer(data={"year": year, "books": request.data.get("books")})
        serializer.is_valid(raise_exception=True)
        Goal.objects.update_or_create(user=request.user, year=year, defaults={"books": serializer.validated_data["books"]})
        return Response(serializer.data)

    def delete(self, request, year):
        Goal.objects.filter(user=request.user, year=year).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ImportView(APIView):
    """
    Adds a journal kept in the browser (or a backup file) to the account.
    Nothing already in the account is overwritten; only missing items are added.
    """

    def post(self, request):
        data = request.data if isinstance(request.data, dict) else {}
        saved = data.get("saved") or {}
        favorites = data.get("favorites") or {}
        quotes = data.get("quotes") or []
        goals = data.get("goals") or {}
        if not all(isinstance(x, dict) for x in (saved, favorites, goals)) or not isinstance(quotes, list):
            raise ValidationError("That isn’t a DAISELLE journal.")
        if len(saved) + len(favorites) + len(quotes) + len(goals) > MAX_IMPORT:
            raise ValidationError(f"A journal can bring in at most {MAX_IMPORT} items at once.")

        user = request.user
        added = {"saved": 0, "favorites": 0, "quotes": 0, "goals": 0}
        skipped = 0
        with transaction.atomic():
            for key, model, ser, field in (
                ("saved", ShelfEntry, ShelfEntrySerializer, saved),
                ("favorites", Favorite, FavoriteSerializer, favorites),
            ):
                have = set(model.objects.filter(user=user).values_list("book_id", flat=True))
                for book_id, item in field.items():
                    if book_id in have or not isinstance(item, dict):
                        continue
                    s = ser(data=item)
                    try:
                        checked_book_id(book_id)
                        s.is_valid(raise_exception=True)
                    except ValidationError:
                        skipped += 1
                        continue
                    s.save(user=user, book_id=book_id)
                    added[key] += 1

            have = set(str(i) for i in Quote.objects.filter(user=user).values_list("id", flat=True))
            for item in quotes:
                if not isinstance(item, dict) or str(item.get("id")) in have:
                    continue
                s = QuoteSerializer(data=item)
                if not s.is_valid() or Quote.objects.filter(pk=s.validated_data.get("id")).exists():
                    skipped += 1
                    continue
                s.save(user=user)
                added["quotes"] += 1

            have = set(Goal.objects.filter(user=user).values_list("year", flat=True))
            for year, books in goals.items():
                s = GoalSerializer(data={"year": year, "books": books})
                if not s.is_valid():
                    skipped += 1
                    continue
                if s.validated_data["year"] in have:
                    continue
                s.save(user=user)
                added["goals"] += 1

        return Response({"added": added, "skipped": skipped, "journal": journal_for(user)})
