from rest_framework import serializers

from .models import Achievement


class AchievementSerializer(serializers.ModelSerializer):
    kind_label = serializers.CharField(source="get_kind_display", read_only=True)
    certificate_url = serializers.SerializerMethodField()

    class Meta:
        model = Achievement
        fields = [
            "id",
            "title",
            "kind",
            "kind_label",
            "organization",
            "description",
            "date",
            "date_label",
            "certificate_url",
            "verification_url",
            "seal_kanji",
        ]

    def get_certificate_url(self, obj) -> str | None:
        if not obj.certificate:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.certificate.url) if request else obj.certificate.url
