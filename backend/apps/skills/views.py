from rest_framework import viewsets

from .models import Skill
from .serializers import SkillSerializer


class SkillViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = SkillSerializer
    lookup_field = "slug"
    filterset_fields = ["branch", "status"]
    pagination_class = None

    def get_queryset(self):
        return Skill.objects.public()
