from rest_framework import viewsets

from apps.core.models import SiteSettings

from .models import Community, Experience, TimelineEvent
from .serializers import CommunitySerializer, ExperienceSerializer, TimelineEventSerializer


class ExperienceViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ExperienceSerializer
    pagination_class = None

    def get_queryset(self):
        if not SiteSettings.load().show_experience:
            return Experience.objects.none()
        return Experience.objects.public()


class CommunityViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CommunitySerializer
    pagination_class = None

    def get_queryset(self):
        if not SiteSettings.load().show_community:
            return Community.objects.none()
        return Community.objects.public()


class TimelineViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = TimelineEventSerializer
    pagination_class = None

    def get_queryset(self):
        return TimelineEvent.objects.public()
