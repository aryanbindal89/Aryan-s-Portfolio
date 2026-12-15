from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers, status
from rest_framework.decorators import api_view, authentication_classes, throttle_classes
from rest_framework.response import Response

from apps.core.models import SiteSettings
from apps.core.throttles import AssistantThrottle

from .services import answer


class AssistantQuestionSerializer(serializers.Serializer):
    message = serializers.CharField(min_length=2, max_length=500, trim_whitespace=True)


@extend_schema(
    request=AssistantQuestionSerializer,
    responses=inline_serializer("AssistantAnswer", {"answer": serializers.CharField(), "source": serializers.CharField()}),
)
@api_view(["POST"])
@authentication_classes([])
@throttle_classes([AssistantThrottle])
def ask(request):
    if not SiteSettings.load().assistant_enabled:
        return Response({"detail": "The assistant is disabled."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    serializer = AssistantQuestionSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(answer(serializer.validated_data["message"]))
