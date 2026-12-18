from django.db.models import F
from django.utils import timezone
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers, status
from rest_framework.decorators import api_view, authentication_classes, throttle_classes
from rest_framework.response import Response

from apps.core.throttles import AnalyticsThrottle

from .models import DailyEventCount

ALLOWED_EVENTS = {
    "visit",
    "intro_skipped",
    "theme_switch",
    "explore_enter",
    "terminal_open",
    "assistant_open",
    "project_open",
    "crest_found",
    "resume_download",
    "contact_click",
}


@extend_schema(
    request=inline_serializer("AnalyticsEvent", {"name": serializers.ChoiceField(choices=sorted(ALLOWED_EVENTS))}),
    responses={204: None},
)
@api_view(["POST"])
@authentication_classes([])
@throttle_classes([AnalyticsThrottle])
def record_event(request):
    name = str(request.data.get("name", ""))
    if name not in ALLOWED_EVENTS:
        return Response({"detail": "Unknown event."}, status=status.HTTP_400_BAD_REQUEST)
    today = timezone.localdate()
    obj, _ = DailyEventCount.objects.get_or_create(name=name, day=today)
    DailyEventCount.objects.filter(pk=obj.pk).update(count=F("count") + 1)
    return Response(status=status.HTTP_204_NO_CONTENT)
