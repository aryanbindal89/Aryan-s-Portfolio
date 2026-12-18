"""Builds the assistant's knowledge strictly from PUBLIC, published content."""
from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class Knowledge:
    name: str = "Aryan Agrawal"
    headline: str = ""
    bio: str = ""
    education: str = ""
    interests: list[str] = field(default_factory=list)
    projects: list[dict] = field(default_factory=list)
    skills: dict[str, list[str]] = field(default_factory=dict)
    achievements: list[dict] = field(default_factory=list)
    experience: list[dict] = field(default_factory=list)
    community: list[str] = field(default_factory=list)
    links: list[dict] = field(default_factory=list)
    public_email: str = ""
    public_phone: str = ""

    def as_context(self) -> str:
        lines = [f"Name: {self.name}", f"Headline: {self.headline}", f"Education: {self.education}"]
        if self.bio:
            lines.append(f"Bio: {self.bio}")
        if self.interests:
            lines.append("Interests: " + ", ".join(self.interests))
        for branch, names in self.skills.items():
            lines.append(f"Skills — {branch}: {', '.join(names)}")
        for p in self.projects:
            tech = ", ".join(p["technologies"])
            link = f" Repository: {p['github_url']}" if p["github_url"] else ""
            lines.append(f"Project {p['title']} ({p['category']}; {tech}): {p['summary']}{link}")
            for f in p["features"]:
                lines.append(f"  - {f.get('status', 'feature')}: {f.get('text', '')}")
        for a in self.achievements:
            org = f" — {a['organization']}" if a["organization"] else ""
            lines.append(f"Achievement: {a['title']}{org}. {a['description']}")
        for e in self.experience:
            lines.append(f"Experience: {e['role']} at {e['organization']}")
        if self.community:
            lines.append("Community: " + ", ".join(self.community))
        for link in self.links:
            lines.append(f"Link ({link['platform']}): {link['url']}")
        contact = [f"email {self.public_email}" if self.public_email else "", f"phone {self.public_phone}" if self.public_phone else ""]
        contact += [f"{l['platform']} {l['url']}" for l in self.links if l["platform"] == "LinkedIn"]
        lines.append("Contact: " + (", ".join(c for c in contact if c) or "see the Communication Channel section"))
        return "\n".join(lines)


def build_knowledge() -> Knowledge:
    from apps.achievements.models import Achievement
    from apps.core.models import SiteSettings
    from apps.experience.models import Community, Experience
    from apps.profiles.models import Profile
    from apps.projects.models import Project
    from apps.skills.models import Skill

    site = SiteSettings.load()
    kb = Knowledge()
    profile = Profile.objects.prefetch_related("social_links").first()
    if profile:
        kb.name = profile.full_name
        kb.headline = profile.headline
        kb.bio = profile.biography
        kb.education = ", ".join(x for x in [profile.degree, profile.university] if x)
        kb.interests = list(profile.interests or [])
        kb.links = [{"platform": l.get_platform_display(), "url": l.url} for l in profile.social_links.all() if l.is_visible]
        kb.public_email = profile.public_email
        kb.public_phone = profile.public_phone
    for p in Project.objects.public():
        kb.projects.append(
            {
                "title": p.title,
                "slug": p.slug,
                "category": p.category,
                "summary": p.summary,
                "technologies": [t.name for t in p.technologies.all()],
                "features": p.features or [],
                "github_url": p.github_url,
            }
        )
    for s in Skill.objects.public():
        label = s.name if s.status in ("practiced", "used_in_projects") else f"{s.name} ({s.get_status_display().lower()})"
        kb.skills.setdefault(s.get_branch_display(), []).append(label)
    kb.achievements = [
        {"title": a.title, "organization": a.organization, "description": a.description} for a in Achievement.objects.public()
    ]
    if site.show_experience:
        kb.experience = [{"role": e.role, "organization": e.organization} for e in Experience.objects.public()]
    if site.show_community:
        kb.community = [c.name for c in Community.objects.public()]
    return kb
