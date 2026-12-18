from django.contrib import admin

from .models import Profile, SocialLink


class SocialLinkInline(admin.TabularInline):
    model = SocialLink
    extra = 0


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    inlines = [SocialLinkInline]
    list_display = ("full_name", "headline", "university", "has_resume")
    fieldsets = (
        ("Identity", {"fields": ("full_name", "headline", "tagline", "alt_taglines", "identities", "interests")}),
        ("Story", {"fields": ("biography",)}),
        ("Education", {"fields": ("university", "degree", "location")}),
        ("Files", {"fields": ("profile_image", "resume")}),
        ("Contact", {"fields": ("public_email", "public_phone")}),
        ("Private", {"fields": ("admin_notes",), "classes": ("collapse",)}),
    )

    @admin.display(boolean=True, description="Resume uploaded")
    def has_resume(self, obj):
        return bool(obj.resume)
