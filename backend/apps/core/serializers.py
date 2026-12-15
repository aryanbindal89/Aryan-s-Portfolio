from rest_framework import serializers

from .models import SiteSettings


class SiteSettingsSerializer(serializers.ModelSerializer):
    resume_available = serializers.SerializerMethodField()
    ai_provider = serializers.SerializerMethodField()

    class Meta:
        model = SiteSettings
        fields = [
            "default_theme",
            "intro_enabled",
            "explore_mode_enabled",
            "assistant_enabled",
            "resume_visible",
            "resume_available",
            "show_experience",
            "show_community",
            "terminal_enabled",
            "contact_form_enabled",
            "feature_toggles",
            "ai_provider",
        ]

    def get_resume_available(self, obj) -> bool:
        from apps.profiles.models import Profile

        profile = Profile.objects.first()
        return bool(obj.resume_visible and profile and profile.resume)

    def get_ai_provider(self, obj) -> str:
        from django.conf import settings

        return "gemini" if settings.GEMINI_API_KEY else "faq"
