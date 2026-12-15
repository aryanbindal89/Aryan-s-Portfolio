from django.db import models

from apps.core.managers import PublishedQuerySet
from apps.core.models import TimeStampedModel
from apps.core.validators import image_validators


class Technology(models.Model):
    name = models.CharField(max_length=60, unique=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "Technologies"

    def __str__(self) -> str:
        return self.name


class ProjectQuerySet(PublishedQuerySet):
    def public(self):
        return super().public().prefetch_related("technologies", "screenshots")


class Project(TimeStampedModel):
    class Status(models.TextChoices):
        UNSPECIFIED = "unspecified", "Not specified (hidden publicly)"
        CONCEPT = "concept", "Concept"
        IN_DEVELOPMENT = "in_development", "In development"
        PROTOTYPE = "prototype", "Prototype"
        ACTIVE = "active", "Active"
        COMPLETED = "completed", "Completed"
        ARCHIVED = "archived", "Archived"

    mission_number = models.PositiveSmallIntegerField(default=0)
    title = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True)
    category = models.CharField(max_length=80)
    summary = models.CharField(max_length=300)
    description = models.TextField(blank=True)
    problem = models.TextField(blank=True, help_text="Problem being addressed. Leave blank if not confirmed.")
    features = models.JSONField(
        default=list,
        blank=True,
        help_text='List of {"text": "...", "status": "implemented" | "planned"}.',
    )
    technologies = models.ManyToManyField(Technology, blank=True, related_name="projects")
    cover_image = models.ImageField(upload_to="projects/covers/", blank=True, validators=image_validators)
    github_url = models.URLField(blank=True)
    live_url = models.URLField(blank=True)
    case_study_url = models.URLField(blank=True)
    development_status = models.CharField(max_length=20, choices=Status.choices, default=Status.UNSPECIFIED)
    is_featured = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)
    display_order = models.PositiveSmallIntegerField(default=0)
    needs_review = models.BooleanField(default=False, help_text="Private reminder: content still needs confirmation.")

    objects = ProjectQuerySet.as_manager()

    class Meta:
        ordering = ["display_order", "mission_number", "title"]

    def __str__(self) -> str:
        return self.title


class ProjectScreenshot(models.Model):
    project = models.ForeignKey(Project, related_name="screenshots", on_delete=models.CASCADE)
    image = models.ImageField(upload_to="projects/screens/", validators=image_validators)
    caption = models.CharField(max_length=160, blank=True)
    alt_text = models.CharField(max_length=200)
    display_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["display_order", "id"]
