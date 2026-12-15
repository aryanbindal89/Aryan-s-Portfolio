from rest_framework import serializers

from .models import Community, Experience, TimelineEvent


class ExperienceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Experience
        fields = ["id", "organization", "role", "description", "start_date", "end_date", "is_current"]


class CommunitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Community
        fields = ["id", "name", "role", "description"]


class TimelineEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = TimelineEvent
        fields = ["id", "title", "description", "date", "date_label", "kanji"]
