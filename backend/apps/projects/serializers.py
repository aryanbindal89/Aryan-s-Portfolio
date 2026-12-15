from rest_framework import serializers

from .models import Project, ProjectScreenshot


class ScreenshotSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = ProjectScreenshot
        fields = ["url", "caption", "alt_text"]

    def get_url(self, obj) -> str | None:
        request = self.context.get("request")
        return request.build_absolute_uri(obj.image.url) if request else obj.image.url


class ProjectSerializer(serializers.ModelSerializer):
    technologies = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    screenshots = ScreenshotSerializer(many=True, read_only=True)
    cover_image_url = serializers.SerializerMethodField()
    development_status = serializers.SerializerMethodField()
    development_status_label = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = [
            "mission_number",
            "title",
            "slug",
            "category",
            "summary",
            "description",
            "problem",
            "features",
            "technologies",
            "cover_image_url",
            "screenshots",
            "github_url",
            "live_url",
            "case_study_url",
            "development_status",
            "development_status_label",
            "is_featured",
        ]

    def get_cover_image_url(self, obj) -> str | None:
        if not obj.cover_image:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.cover_image.url) if request else obj.cover_image.url

    def get_development_status(self, obj) -> str | None:
        return None if obj.development_status == Project.Status.UNSPECIFIED else obj.development_status

    def get_development_status_label(self, obj) -> str | None:
        if obj.development_status == Project.Status.UNSPECIFIED:
            return None
        return obj.get_development_status_display()
