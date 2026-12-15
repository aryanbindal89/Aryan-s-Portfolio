from drf_spectacular.utils import extend_schema
from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes, throttle_classes
from rest_framework.response import Response

from apps.core.models import SiteSettings
from apps.core.throttles import ContactThrottle

from .serializers import ContactMessageSerializer
from .services import notify_owner


@extend_schema(request=ContactMessageSerializer, responses={201: None})
@api_view(["POST"])
@authentication_classes([])  # public form: no session auth, so no CSRF coupling
@throttle_classes([ContactThrottle])
def create_message(request):
    if not SiteSettings.load().contact_form_enabled:
        return Response({"detail": "The contact form is currently closed."}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
    serializer = ContactMessageSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    if serializer.is_spam:
        # Answer exactly like a success so bots get no signal, but store nothing.
        return Response({"detail": "Message received. Thank you!"}, status=status.HTTP_201_CREATED)
    message = serializer.save()
    notify_owner(message)
    return Response({"detail": "Message received. Thank you!"}, status=status.HTTP_201_CREATED)
