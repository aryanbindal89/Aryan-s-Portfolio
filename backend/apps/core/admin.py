from django.contrib import admin

from .models import SiteSettings


@admin.register(SiteSettings)
class SiteSettingsAdmin(admin.ModelAdmin):
    fieldsets = (
        ("Experience", {"fields": ("default_theme", "intro_enabled", "explore_mode_enabled", "terminal_enabled")}),
        ("Sections", {"fields": ("show_experience", "show_community", "contact_form_enabled")}),
        ("Assistant & resume", {"fields": ("assistant_enabled", "resume_visible")}),
        ("Advanced", {"fields": ("feature_toggles",), "classes": ("collapse",)}),
    )

    def has_add_permission(self, request):
        return not SiteSettings.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False
