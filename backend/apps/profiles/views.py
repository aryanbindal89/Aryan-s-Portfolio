from django.http import Http404
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Profile
from .serializers import ProfileSerializer


@extend_schema(responses=ProfileSerializer)
@api_view(["GET"])
def profile_detail(request):
    profile = Profile.objects.prefetch_related("social_links").first()
    if profile is None:
        raise Http404
    return Response(ProfileSerializer(profile, context={"request": request}).data)
