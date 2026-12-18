from django.db import models

from apps.core.models import TimeStampedModel
from apps.core.validators import image_validators, resume_validators


class Profile(TimeStampedModel):
    full_name = models.CharField(max_length=120)
    headline = models.CharField(max_length=200)
    tagline = models.CharField(max_length=200, blank=True)
    alt_taglines = models.JSONField(default=list, blank=True)
    biography = models.TextField(blank=True)
    university = models.CharField(max_length=160, blank=True)
    degree = models.CharField(max_length=160, blank=True)
    location = models.CharField(max_length=120, blank=True)
    identities = models.JSONField(default=list, blank=True, help_text="Short professional identity labels.")
    interests = models.JSONField(default=list, blank=True)
    profile_image = models.ImageField(upload_to="profile/", blank=True, validators=image_validators)
    resume = models.FileField(upload_to="resume/", blank=True, validators=resume_validators)
    public_email = models.EmailField(blank=True, help_text="Shown publicly on the contact section. Leave blank to hide.")
    public_phone = models.CharField(max_length=20, blank=True, help_text="Shown publicly with a call link, e.g. +91 90452 41620. Leave blank to hide.")
    admin_notes = models.TextField(blank=True, help_text="Private. Never exposed by the API.")

    def __str__(self) -> str:
        return self.full_name


class SocialLink(models.Model):
    class Platform(models.TextChoices):
        GITHUB = "github", "GitHub"
        LINKEDIN = "linkedin", "LinkedIn"
        X = "x", "X / Twitter"
        INSTAGRAM = "instagram", "Instagram"
        WEBSITE = "website", "Website"
        OTHER = "other", "Other"

    profile = models.ForeignKey(Profile, related_name="social_links", on_delete=models.CASCADE)
    platform = models.CharField(max_length=20, choices=Platform.choices)
    label = models.CharField(max_length=60, blank=True)
    url = models.URLField()
    display_order = models.PositiveSmallIntegerField(default=0)
    is_visible = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order", "id"]

    def __str__(self) -> str:
        return f"{self.get_platform_display()} — {self.url}"
