from django.db import connection
from django.http import JsonResponse
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import SiteSettings
from .serializers import SiteSettingsSerializer


def health(request):
    try:
        connection.ensure_connection()
        db = "ok"
    except Exception:  # pragma: no cover - only hit when the DB is down
        db = "unavailable"
    return JsonResponse({"status": "ok" if db == "ok" else "degraded", "database": db})


@extend_schema(responses=SiteSettingsSerializer)
@api_view(["GET"])
def site_settings(request):
    return Response(SiteSettingsSerializer(SiteSettings.load(), context={"request": request}).data)


@extend_schema(responses={200: dict}, summary="All public portfolio content in one response")
@api_view(["GET"])
def portfolio_bundle(request):
    """Everything the public site needs in one request (published content only)."""
    from apps.achievements.models import Achievement
    from apps.achievements.serializers import AchievementSerializer
    from apps.experience.models import Community, Experience, TimelineEvent
    from apps.experience.serializers import CommunitySerializer, ExperienceSerializer, TimelineEventSerializer
    from apps.profiles.models import Profile
    from apps.profiles.serializers import ProfileSerializer
    from apps.projects.models import Project
    from apps.projects.serializers import ProjectSerializer
    from apps.skills.models import Skill
    from apps.skills.serializers import SkillSerializer

    ctx = {"request": request}
    settings_obj = SiteSettings.load()
    profile = Profile.objects.prefetch_related("social_links").first()
    data = {
        "settings": SiteSettingsSerializer(settings_obj, context=ctx).data,
        "profile": ProfileSerializer(profile, context=ctx).data if profile else None,
        "projects": ProjectSerializer(Project.objects.public(), many=True, context=ctx).data,
        "skills": SkillSerializer(Skill.objects.public(), many=True, context=ctx).data,
        "achievements": AchievementSerializer(Achievement.objects.public(), many=True, context=ctx).data,
        "experience": ExperienceSerializer(Experience.objects.public(), many=True, context=ctx).data
        if settings_obj.show_experience
        else [],
        "community": CommunitySerializer(Community.objects.public(), many=True, context=ctx).data
        if settings_obj.show_community
        else [],
        "timeline": TimelineEventSerializer(TimelineEvent.objects.public(), many=True, context=ctx).data,
    }
    return Response(data)
