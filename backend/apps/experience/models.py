from django.db import models

from apps.core.managers import PublicQuerySet


class Experience(models.Model):
    organization = models.CharField(max_length=160)
    role = models.CharField(max_length=160)
    description = models.TextField(blank=True, help_text="Only confirmed responsibilities.")
    start_date = models.DateField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)
    display_order = models.PositiveSmallIntegerField(default=0)
    is_visible = models.BooleanField(default=True)

    objects = PublicQuerySet.as_manager()

    class Meta:
        ordering = ["display_order", "-start_date"]

    def __str__(self) -> str:
        return f"{self.role} @ {self.organization}"


class Community(models.Model):
    name = models.CharField(max_length=160)
    role = models.CharField(max_length=120, blank=True)
    description = models.TextField(blank=True)
    display_order = models.PositiveSmallIntegerField(default=0)
    is_visible = models.BooleanField(default=True)

    objects = PublicQuerySet.as_manager()

    class Meta:
        ordering = ["display_order", "name"]
        verbose_name_plural = "Communities"

    def __str__(self) -> str:
        return self.name


class TimelineEvent(models.Model):
    title = models.CharField(max_length=160)
    description = models.TextField(blank=True)
    date = models.DateField(null=True, blank=True, help_text="Only fill in when confirmed.")
    date_label = models.CharField(max_length=40, blank=True)
    kanji = models.CharField(max_length=2, blank=True)
    display_order = models.PositiveSmallIntegerField(default=0)
    is_visible = models.BooleanField(default=True)

    objects = PublicQuerySet.as_manager()

    class Meta:
        ordering = ["display_order", "date"]

    def __str__(self) -> str:
        return self.title
