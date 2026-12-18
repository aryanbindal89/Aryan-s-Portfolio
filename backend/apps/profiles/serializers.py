from rest_framework import serializers

from apps.core.models import SiteSettings

from .models import Profile, SocialLink


class SocialLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = SocialLink
        fields = ["platform", "label", "url", "display_order"]


class ProfileSerializer(serializers.ModelSerializer):
    social_links = serializers.SerializerMethodField()
    resume_url = serializers.SerializerMethodField()
    profile_image_url = serializers.SerializerMethodField()

    class Meta:
        model = Profile
        fields = [
            "full_name",
            "headline",
            "tagline",
            "alt_taglines",
            "biography",
            "university",
            "degree",
            "location",
            "identities",
            "interests",
            "public_email",
            "public_phone",
            "profile_image_url",
            "resume_url",
            "social_links",
        ]

    def get_social_links(self, obj) -> list[dict]:
        links = [link for link in obj.social_links.all() if link.is_visible]
        return SocialLinkSerializer(links, many=True).data

    def _abs(self, f):
        if not f:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(f.url) if request else f.url

    def get_resume_url(self, obj) -> str | None:
        if not SiteSettings.load().resume_visible:
            return None
        return self._abs(obj.resume)

    def get_profile_image_url(self, obj) -> str | None:
        return self._abs(obj.profile_image)
