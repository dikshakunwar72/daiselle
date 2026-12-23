from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .serializers import (
    ChangePasswordSerializer,
    ForgotPasswordSerializer,
    LoginSerializer,
    RegisterSerializer,
    ResetPasswordSerializer,
    UserSerializer,
    tokens_for,
)

User = get_user_model()


class RegisterView(APIView):
    permission_classes = (permissions.AllowAny,)
    throttle_scope = "auth"

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({"user": UserSerializer(user).data, **tokens_for(user)}, status=status.HTTP_201_CREATED)


class LoginView(TokenObtainPairView):
    serializer_class = LoginSerializer
    throttle_scope = "auth"


class RefreshView(TokenRefreshView):
    throttle_scope = "auth"


class LogoutView(APIView):
    """Revokes the refresh token so it can't be used again."""

    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        try:
            RefreshToken(request.data.get("refresh", "")).blacklist()
        except TokenError:
            pass  # already expired or revoked: the reader is signed out either way
        return Response(status=status.HTTP_204_NO_CONTENT)


class MeView(generics.RetrieveUpdateDestroyAPIView):
    """The signed-in reader's profile. DELETE removes the account and everything in it."""

    serializer_class = UserSerializer
    http_method_names = ("get", "patch", "delete")

    def get_object(self):
        return self.request.user


def sign_out_everywhere(user):
    """Cancels every refresh token the reader has, on every device."""
    for token in OutstandingToken.objects.filter(user=user):
        BlacklistedToken.objects.get_or_create(token=token)


RESET_EMAIL = """Hello {name},

Someone asked to reset the password for your DAISELLE account. If it was you, open this link to choose a new password:

{link}

The link works for one hour, and only once. If you didn't ask for this, you can ignore this email: your password stays the same.

DAISELLE
Where stories bloom, worlds unfold, and every reader belongs.
"""


class ForgotPasswordView(APIView):
    """Emails a reset link. Answers the same whether or not the email has an account, so nobody can use it to find out."""

    permission_classes = (permissions.AllowAny,)
    throttle_scope = "password"

    def post(self, request):
        if not settings.DEBUG and settings.EMAIL_BACKEND.endswith("console.EmailBackend"):
            # emails would only be printed in the server log: say so instead of pretending
            return Response(
                {"detail": "Password reset by email isn’t switched on for this site yet. Please contact DAISELLE for help."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = User.objects.filter(email=serializer.validated_data["email"], is_active=True).first()
        if user and user.has_usable_password():
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)
            link = f"{settings.FRONTEND_URL}/reset-password?uid={uid}&token={token}"
            send_mail(
                "Reset your DAISELLE password",
                RESET_EMAIL.format(name=user.name, link=link),
                settings.DEFAULT_FROM_EMAIL,
                [user.email],
            )
        return Response(status=status.HTTP_204_NO_CONTENT)


class ResetPasswordView(APIView):
    permission_classes = (permissions.AllowAny,)
    throttle_scope = "auth"

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        user.set_password(serializer.validated_data["password"])
        user.save(update_fields=["password"])
        sign_out_everywhere(user)
        return Response(status=status.HTTP_204_NO_CONTENT)


class ChangePasswordView(APIView):
    """Changes the password, signs out every other device, and keeps this one signed in."""

    throttle_scope = "auth"

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        user = request.user
        user.set_password(serializer.validated_data["password"])
        user.save(update_fields=["password"])
        sign_out_everywhere(user)
        return Response(tokens_for(user))
