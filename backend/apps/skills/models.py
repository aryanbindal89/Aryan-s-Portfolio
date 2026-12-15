from django.db import models

from apps.core.managers import PublicQuerySet


class SkillQuerySet(PublicQuerySet):
    def public(self):
        return super().public().prefetch_related("related_projects")


class Skill(models.Model):
    class Branch(models.TextChoices):
        FULLSTACK = "fullstack", "Full-Stack Development"
        PROGRAMMING = "programming", "Programming"
        AI = "ai", "Artificial Intelligence"
        SECURITY = "security", "Cybersecurity"
        ENGINEERING = "engineering", "Engineering & Emerging Tech"
        TOOLS = "tools", "Developer Tools"

    class Status(models.TextChoices):
        PRACTICED = "practiced", "Practiced"
        USED_IN_PROJECTS = "used_in_projects", "Used in Projects"
        LEARNING = "learning", "Currently Learning"
        EXPLORING = "exploring", "Exploring"

    name = models.CharField(max_length=80)
    slug = models.SlugField(max_length=90, unique=True)
    branch = models.CharField(max_length=20, choices=Branch.choices)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PRACTICED)
    icon = models.CharField(max_length=40, blank=True, help_text="Optional short icon key used by the frontend.")
    description = models.TextField(blank=True)
    applications = models.TextField(blank=True, help_text="Practical applications.")
    learning_objectives = models.TextField(blank=True)
    related_projects = models.ManyToManyField("projects.Project", blank=True, related_name="skills")
    display_order = models.PositiveSmallIntegerField(default=0)
    is_visible = models.BooleanField(default=True)

    objects = SkillQuerySet.as_manager()

    class Meta:
        ordering = ["branch", "display_order", "name"]

    def __str__(self) -> str:
        return self.name
