from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase

PASSWORD = "garden-path-42"


class ApiTestCase(APITestCase):
    def setUp(self):
        cache.clear()  # throttling counts live in the cache

    def register(self, email="ada@example.com", name="Ada", password=PASSWORD):
        return self.client.post("/api/auth/register/", {"name": name, "email": email, "password": password}, format="json")

    def sign_in_as(self, email="ada@example.com", name="Ada"):
        res = self.register(email=email, name=name)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
        return res.data


class AccountTests(ApiTestCase):
    def test_register_returns_profile_and_tokens(self):
        res = self.register(email="Ada@Example.com")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["user"]["email"], "ada@example.com")
        self.assertEqual(res.data["user"]["name"], "Ada")
        self.assertIn("access", res.data)
        self.assertNotIn("password", res.data["user"])

    def test_duplicate_email_is_refused(self):
        self.register()
        res = self.register(email="ADA@example.com")
        self.assertEqual(res.status_code, 400)
        self.assertIn("email", res.data)

    def test_weak_password_is_refused(self):
        res = self.register(password="12345678")
        self.assertEqual(res.status_code, 400)
        self.assertIn("non_field_errors", res.data)  # the website shows these under the password field

    def test_password_is_hashed(self):
        from accounts.models import User

        self.register()
        user = User.objects.get(email="ada@example.com")
        self.assertNotEqual(user.password, PASSWORD)
        self.assertTrue(user.check_password(PASSWORD))

    def test_login_and_wrong_password(self):
        self.register()
        ok = self.client.post("/api/auth/token/", {"email": " ADA@example.com ", "password": PASSWORD}, format="json")
        self.assertEqual(ok.status_code, 200)
        self.assertEqual(ok.data["user"]["name"], "Ada")
        bad = self.client.post("/api/auth/token/", {"email": "ada@example.com", "password": "nope-nope-1"}, format="json")
        self.assertEqual(bad.status_code, 401)

    def test_me_rename_and_delete(self):
        self.sign_in_as()
        self.assertEqual(self.client.get("/api/auth/me/").data["name"], "Ada")
        res = self.client.patch("/api/auth/me/", {"name": "  Ada L.  ", "email": "evil@example.com"}, format="json")
        self.assertEqual(res.data["name"], "Ada L.")
        self.assertEqual(res.data["email"], "ada@example.com")  # email can't be changed here
        self.assertEqual(self.client.delete("/api/auth/me/").status_code, 204)
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)

    def test_logout_revokes_refresh_token(self):
        tokens = self.sign_in_as()
        self.assertEqual(self.client.post("/api/auth/logout/", {"refresh": tokens["refresh"]}, format="json").status_code, 204)
        res = self.client.post("/api/auth/token/refresh/", {"refresh": tokens["refresh"]}, format="json")
        self.assertEqual(res.status_code, 401)

    def test_signed_out_requests_are_refused(self):
        self.assertEqual(self.client.get("/api/journal/").status_code, 401)


class JournalTests(ApiTestCase):
    book = {"title": "Pride and Prejudice", "authors": ["Jane Austen"], "coverId": 14348537, "pageCount": 432}

    def test_shelf_save_update_and_remove(self):
        self.sign_in_as()
        res = self.client.put("/api/journal/shelf/OL66554W/", {**self.book, "status": "want"}, format="json")
        self.assertEqual(res.status_code, 201)
        res = self.client.put("/api/journal/shelf/OL66554W/", {"status": "reading", "currentPage": 9999}, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["currentPage"], 432)  # can't read past the last page
        journal = self.client.get("/api/journal/").data
        self.assertEqual(journal["saved"]["OL66554W"]["status"], "reading")
        self.client.delete("/api/journal/shelf/OL66554W/")
        self.assertEqual(self.client.get("/api/journal/").data["saved"], {})

    def test_bad_book_id_and_status_are_refused(self):
        self.sign_in_as()
        self.assertEqual(self.client.put("/api/journal/shelf/not-a-book/", self.book, format="json").status_code, 400)
        self.assertEqual(self.client.put("/api/journal/shelf/OL1W/", {**self.book, "status": "lost"}, format="json").status_code, 400)

    def test_readers_only_see_their_own_journal(self):
        self.sign_in_as()
        self.client.put("/api/journal/shelf/OL66554W/", self.book, format="json")
        quote = self.client.post("/api/journal/quotes/", {"text": "A line"}, format="json").data
        self.sign_in_as(email="bo@example.com", name="Bo")
        journal = self.client.get("/api/journal/").data
        self.assertEqual(journal["saved"], {})
        self.assertEqual(journal["quotes"], [])
        self.assertEqual(self.client.patch(f"/api/journal/quotes/{quote['id']}/", {"text": "x"}, format="json").status_code, 404)

    def test_quotes_and_goals(self):
        self.sign_in_as()
        self.assertEqual(self.client.post("/api/journal/quotes/", {"text": "   "}, format="json").status_code, 400)
        q = self.client.post("/api/journal/quotes/", {"text": "No enjoyment like reading", "bookTitle": "P&P"}, format="json").data
        self.client.patch(f"/api/journal/quotes/{q['id']}/", {"note": "Caroline"}, format="json")
        self.client.put("/api/journal/goals/2026/", {"books": 12}, format="json")
        self.assertEqual(self.client.put("/api/journal/goals/2026/", {"books": 0}, format="json").status_code, 400)
        journal = self.client.get("/api/journal/").data
        self.assertEqual(journal["quotes"][0]["note"], "Caroline")
        self.assertEqual(journal["goals"], {"2026": 12})

    def test_import_adds_missing_items_without_overwriting(self):
        self.sign_in_as()
        self.client.put("/api/journal/shelf/OL66554W/", {**self.book, "status": "finished"}, format="json")
        local = {
            "saved": {
                "OL66554W": {**self.book, "status": "want"},
                "OL27448W": {"title": "The Lord of the Rings", "authors": ["J.R.R. Tolkien"], "status": "reading"},
                "bad id": {"title": "x"},
            },
            "favorites": {"OL27448W": {"title": "The Lord of the Rings", "authors": []}},
            "quotes": [{"id": "1b4e28ba-2fa1-11d2-883f-0016d3cca427", "text": "Not all who wander are lost"}],
            "goals": {"2026": 20},
        }
        res = self.client.post("/api/journal/import/", local, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["added"], {"saved": 1, "favorites": 1, "quotes": 1, "goals": 1})
        self.assertEqual(res.data["skipped"], 1)
        self.assertEqual(res.data["journal"]["saved"]["OL66554W"]["status"], "finished")  # kept the account's copy
        again = self.client.post("/api/journal/import/", local, format="json").data
        self.assertEqual(again["added"], {"saved": 0, "favorites": 0, "quotes": 0, "goals": 0})


class ReviewTests(ApiTestCase):
    review = {"bookTitle": "Pride and Prejudice", "bookAuthor": "Jane Austen", "rating": 5, "text": " Loved it ", "spoiler": False}

    def test_write_edit_read_and_delete(self):
        self.sign_in_as()
        res = self.client.put("/api/reviews/mine/OL66554W/", self.review, format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["text"], "Loved it")
        self.assertEqual(res.data["userName"], "Ada")
        self.assertIsNone(res.data["updatedAt"])
        res = self.client.put("/api/reviews/mine/OL66554W/", {"rating": 4}, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertIsNotNone(res.data["updatedAt"])
        self.assertEqual(self.client.get("/api/reviews/mine/OL66554W/").data["rating"], 4)
        self.assertEqual(self.client.get("/api/reviews/mine/OL1W/").status_code, 404)

        self.client.credentials()  # signed out: reviews are public to read
        public = self.client.get("/api/reviews/book/OL66554W/").data
        self.assertEqual(public["summary"], {"count": 1, "average": 4.0})
        self.assertNotIn("email", public["results"][0])
        self.assertEqual(len(self.client.get("/api/reviews/recent/?limit=oops").data), 1)

    def test_one_review_per_reader_and_ownership(self):
        self.sign_in_as()
        self.client.put("/api/reviews/mine/OL66554W/", self.review, format="json")
        self.sign_in_as(email="bo@example.com", name="Bo")
        self.client.put("/api/reviews/mine/OL66554W/", {**self.review, "rating": 2}, format="json")
        self.client.delete("/api/reviews/mine/OL66554W/")  # deletes only Bo's own review
        public = self.client.get("/api/reviews/book/OL66554W/").data
        self.assertEqual(public["summary"]["count"], 1)
        self.assertEqual(public["results"][0]["userName"], "Ada")

    def test_rating_must_be_one_to_five(self):
        self.sign_in_as()
        for rating in (0, 6):
            res = self.client.put("/api/reviews/mine/OL66554W/", {**self.review, "rating": rating}, format="json")
            self.assertEqual(res.status_code, 400)

    def test_signed_out_readers_cannot_write(self):
        self.assertEqual(self.client.put("/api/reviews/mine/OL66554W/", self.review, format="json").status_code, 401)


class ScreenTests(ApiTestCase):
    @override_settings(TMDB_TOKEN="")
    def test_tmdb_off_without_a_key(self):
        self.assertFalse(self.client.get("/api/tmdb/status/").data["enabled"])
        self.assertEqual(self.client.get("/api/tmdb/movie/603/").status_code, 404)

    def test_health(self):
        self.assertEqual(self.client.get("/api/health/").json()["status"], "ok")
