import django_filters
from rest_framework import viewsets

from .models import Project
from .serializers import ProjectSerializer


class ProjectFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(lookup_expr="iexact")
    technology = django_filters.CharFilter(field_name="technologies__name", lookup_expr="iexact")
    featured = django_filters.BooleanFilter(field_name="is_featured")

    class Meta:
        model = Project
        fields = ["category", "technology", "featured"]


class ProjectViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProjectSerializer
    lookup_field = "slug"
    filterset_class = ProjectFilter

    def get_queryset(self):
        return Project.objects.public().distinct()
