"""Load confirmed portfolio content from content/portfolio.json.

Idempotent: existing rows are updated by natural key (slug/title), never duplicated.
Run: python manage.py seed_portfolio
"""
from __future__ import annotations

import json
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils.text import slugify as _slugify


def slugify(value: str) -> str:
    """slugify that keeps C, C++ and C# apart (Django's drops the symbols)."""
    return _slugify(value.replace("++", " plus plus").replace("#", " sharp"))

from apps.achievements.models import Achievement
from apps.core.models import SiteSettings
from apps.experience.models import Community, Experience, TimelineEvent
from apps.profiles.models import Profile, SocialLink
from apps.projects.models import Project, Technology
from apps.skills.models import Skill

DEFAULT_PATH = Path(settings.BASE_DIR).parent / "content" / "portfolio.json"


class Command(BaseCommand):
    help = "Seed the database with confirmed portfolio content."

    def add_arguments(self, parser):
        parser.add_argument("--path", default=str(DEFAULT_PATH))

    @transaction.atomic
    def handle(self, *args, **opts):
        path = Path(opts["path"])
        if not path.exists():
            raise CommandError(f"Content file not found: {path}")
        data = json.loads(path.read_text(encoding="utf-8"))

        s = data["settings"]
        site = SiteSettings.load()
        for key in ("default_theme", "intro_enabled", "explore_mode_enabled", "assistant_enabled", "resume_visible",
                    "show_experience", "show_community", "terminal_enabled", "contact_form_enabled"):
            setattr(site, key, s[key])
        site.save()

        p = data["profile"]
        profile = Profile.objects.first() or Profile()
        for key in ("full_name", "headline", "tagline", "alt_taglines", "biography", "university", "degree",
                    "location", "identities", "interests", "public_email", "public_phone"):
            setattr(profile, key, p[key])
        profile.admin_notes = profile.admin_notes or (
            "TO CONFIRM: public email, LinkedIn URL, profile photo, resume PDF, location."
        )
        profile.save()
        for link in p["social_links"]:
            SocialLink.objects.update_or_create(
                profile=profile, platform=link["platform"],
                defaults={"url": link["url"], "label": link["label"], "display_order": link["display_order"]},
            )

        for item in data["projects"]:
            project, _ = Project.objects.update_or_create(
                slug=item["slug"],
                defaults={
                    "mission_number": item["mission_number"],
                    "title": item["title"],
                    "category": item["category"],
                    "summary": item["summary"],
                    "description": item["description"],
                    "problem": item["problem"],
                    "features": item["features"],
                    "github_url": item["github_url"],
                    "live_url": item["live_url"],
                    "case_study_url": item["case_study_url"],
                    "is_featured": item["is_featured"],
                    "is_published": True,
                    "display_order": item["mission_number"],
                    "needs_review": True,
                },
            )
            project.technologies.set([Technology.objects.get_or_create(name=n)[0] for n in item["technologies"]])

        for order, item in enumerate(data["draft_projects"], start=100):
            Project.objects.get_or_create(
                slug=item["slug"],
                defaults={
                    "title": item["title"],
                    "category": item["category"],
                    "summary": "TO CONFIRM: add a summary before publishing.",
                    "is_published": False,
                    "needs_review": True,
                    "display_order": order,
                },
            )

        for order, item in enumerate(data["skills"]):
            skill, _ = Skill.objects.update_or_create(
                slug=slugify(item["name"]),
                defaults={
                    "name": item["name"],
                    "branch": item["branch"],
                    "status": item["status"],
                    "description": item["description"],
                    "applications": item["applications"],
                    "learning_objectives": item["learning_objectives"],
                    "display_order": order,
                },
            )
            skill.related_projects.set(Project.objects.filter(slug__in=item["related_projects"]))

        for order, item in enumerate(data["achievements"]):
            Achievement.objects.update_or_create(
                title=item["title"],
                defaults={
                    "kind": item["kind"],
                    "organization": item["organization"],
                    "description": item["description"],
                    "date_label": item["date_label"],
                    "seal_kanji": item["seal_kanji"],
                    "display_order": order,
                },
            )

        for order, item in enumerate(data["experience"]):
            Experience.objects.update_or_create(
                organization=item["organization"], role=item["role"],
                defaults={"description": item["description"], "display_order": order},
            )
        for order, item in enumerate(data["community"]):
            Community.objects.update_or_create(name=item["name"], defaults={"role": item["role"], "display_order": order})
        for order, item in enumerate(data["timeline"]):
            TimelineEvent.objects.update_or_create(
                title=item["title"],
                defaults={"description": item["description"], "date_label": item["date_label"],
                          "kanji": item["kanji"], "display_order": order},
            )

        if opts.get("verbosity", 1) > 0:
            self.stdout.write(self.style.SUCCESS(
                f"Seeded: {Project.objects.count()} projects, {Skill.objects.count()} skills, "
                f"{Achievement.objects.count()} achievements, {TimelineEvent.objects.count()} timeline events."
            ))
