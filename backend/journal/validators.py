from django.core.validators import RegexValidator

# Open Library work (…W) or edition (…M) ids, e.g. OL66554W
book_id_validator = RegexValidator(r"^OL\d{1,10}[WM]$", "Not an Open Library book id.")
