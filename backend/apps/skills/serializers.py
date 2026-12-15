from rest_framework import serializers

from .models import Skill


class SkillSerializer(serializers.ModelSerializer):
    branch_label = serializers.CharField(source="get_branch_display", read_only=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)
    related_projects = serializers.SerializerMethodField()

    class Meta:
        model = Skill
        fields = [
            "name",
            "slug",
            "branch",
            "branch_label",
            "status",
            "status_label",
            "icon",
            "description",
            "applications",
            "learning_objectives",
            "related_projects",
        ]

    def get_related_projects(self, obj) -> list[dict]:
        return [{"slug": p.slug, "title": p.title} for p in obj.related_projects.all() if p.is_published]
