from django.db import models


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class SiteSettings(TimeStampedModel):
    """Singleton controlling public features. Edit it in the admin."""

    class Theme(models.TextChoices):
        MIDNIGHT = "midnight", "Midnight Ascension (dark)"
        CELESTIAL = "celestial", "Celestial Ronin (light)"

    default_theme = models.CharField(max_length=16, choices=Theme.choices, default=Theme.MIDNIGHT)
    intro_enabled = models.BooleanField(default=True)
    explore_mode_enabled = models.BooleanField(default=True)
    assistant_enabled = models.BooleanField(default=True)
    resume_visible = models.BooleanField(default=True, help_text="Only takes effect once a resume is uploaded.")
    show_experience = models.BooleanField(default=True)
    show_community = models.BooleanField(default=True)
    terminal_enabled = models.BooleanField(default=True)
    contact_form_enabled = models.BooleanField(default=True)
    feature_toggles = models.JSONField(default=dict, blank=True, help_text="Extra boolean flags exposed to the frontend.")

    class Meta:
        verbose_name = "Site settings"
        verbose_name_plural = "Site settings"

    def __str__(self) -> str:
        return "Site settings"

    def save(self, *args, **kwargs):
        self.pk = 1
        kwargs.pop("force_insert", None)
        existing = type(self).objects.filter(pk=1).values_list("created_at", flat=True).first()
        if existing is not None and self._state.adding:
            self._state.adding = False
            self.created_at = existing
        super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):  # pragma: no cover - singleton is never deleted
        return (0, {})

    @classmethod
    def load(cls) -> "SiteSettings":
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj
