from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    joinedAt = serializers.DateTimeField(source="date_joined", read_only=True)

    class Meta:
        model = User
        fields = ("id", "name", "email", "joinedAt")
        read_only_fields = ("id", "email", "joinedAt")

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Enter the name other readers will see.")
        return value


def tokens_for(user):
    refresh = RefreshToken.for_user(user)
    return {"refresh": str(refresh), "access": str(refresh.access_token)}


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=40)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Enter the name other readers will see.")
        return value

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("There’s already an account with that email. Sign in instead.")
        return value

    def validate(self, data):
        validate_password(data["password"], User(email=data["email"], name=data["name"]))
        return data

    def create(self, data):
        return User.objects.create_user(email=data["email"], password=data["password"], name=data["name"])


class LoginSerializer(TokenObtainPairSerializer):
    """Email + password in; tokens and the reader's profile out."""

    default_error_messages = {"no_active_account": "That email and password don’t match an account."}

    def validate(self, attrs):
        attrs[self.username_field] = attrs.get(self.username_field, "").strip().lower()
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        return value.strip().lower()


class NewPasswordMixin:
    def check_new_password(self, user, password):
        try:
            validate_password(password, user)
        except DjangoValidationError as e:
            raise serializers.ValidationError({"password": list(e.messages)})


class ResetPasswordSerializer(NewPasswordMixin, serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    LINK_PROBLEM = "This reset link has expired or was already used. Ask for a new one."

    def validate(self, data):
        try:
            user = User.objects.get(pk=force_str(urlsafe_base64_decode(data["uid"])), is_active=True)
        except (User.DoesNotExist, ValueError, TypeError, OverflowError):
            raise serializers.ValidationError({"detail": self.LINK_PROBLEM})
        if not default_token_generator.check_token(user, data["token"]):
            raise serializers.ValidationError({"detail": self.LINK_PROBLEM})
        self.check_new_password(user, data["password"])
        data["user"] = user
        return data


class ChangePasswordSerializer(NewPasswordMixin, serializers.Serializer):
    current = serializers.CharField(write_only=True, trim_whitespace=False)
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, data):
        user = self.context["request"].user
        if not user.check_password(data["current"]):
            raise serializers.ValidationError({"current": ["That isn’t your current password."]})
        if data["current"] == data["password"]:
            raise serializers.ValidationError({"password": ["Choose a password different from your current one."]})
        self.check_new_password(user, data["password"])
        return data
