from django.db import models

from apps.core.managers import PublicQuerySet
from apps.core.models import TimeStampedModel
from apps.core.validators import certificate_validators


class Achievement(TimeStampedModel):
    class Kind(models.TextChoices):
        AWARD = "award", "Award"
        SELECTION = "selection", "Selection / Role"
        PARTICIPATION = "participation", "Participation"
        CERTIFICATION = "certification", "Certification"
        MILESTONE = "milestone", "Academic milestone"

    title = models.CharField(max_length=160)
    kind = models.CharField(max_length=20, choices=Kind.choices, default=Kind.AWARD)
    organization = models.CharField(max_length=160, blank=True)
    description = models.TextField(blank=True)
    date = models.DateField(null=True, blank=True, help_text="Only fill in when confirmed.")
    date_label = models.CharField(max_length=40, blank=True, help_text='Optional confirmed label, e.g. "2026".')
    certificate = models.FileField(upload_to="certificates/", blank=True, validators=certificate_validators)
    verification_url = models.URLField(blank=True)
    seal_kanji = models.CharField(max_length=2, blank=True, help_text="Single kanji shown on the hanko seal.")
    display_order = models.PositiveSmallIntegerField(default=0)
    is_visible = models.BooleanField(default=True)

    objects = PublicQuerySet.as_manager()

    class Meta:
        ordering = ["display_order", "-date", "title"]

    def __str__(self) -> str:
        return self.title
