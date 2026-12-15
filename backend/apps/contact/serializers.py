import re

from rest_framework import serializers

from .models import ContactMessage

_LINK_RE = re.compile(r"https?://", re.IGNORECASE)


class ContactMessageSerializer(serializers.ModelSerializer):
    # Honeypot: real visitors never see or fill this field.
    website = serializers.CharField(required=False, allow_blank=True, write_only=True, max_length=200)

    class Meta:
        model = ContactMessage
        fields = ["name", "email", "subject", "message", "website"]
        extra_kwargs = {
            "name": {"min_length": 2},
            "subject": {"min_length": 3},
            "message": {"min_length": 10, "max_length": 5000},
        }

    def validate_name(self, value: str) -> str:
        value = value.strip()
        if any(ch in value for ch in "<>"):
            raise serializers.ValidationError("Please use plain text.")
        return value

    def validate_message(self, value: str) -> str:
        if len(_LINK_RE.findall(value)) > 3:
            raise serializers.ValidationError("Too many links in the message.")
        return value.strip()

    def validate(self, attrs):
        # remember a filled honeypot; the view drops such messages silently
        self.is_spam = bool(attrs.pop("website", ""))
        return attrs
