from rest_framework import viewsets

from .models import Achievement
from .serializers import AchievementSerializer


class AchievementViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AchievementSerializer
    filterset_fields = ["kind"]
    pagination_class = None

    def get_queryset(self):
        return Achievement.objects.public()
