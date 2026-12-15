from django.contrib import admin

from .models import Project, ProjectScreenshot, Technology


class ScreenshotInline(admin.TabularInline):
    model = ProjectScreenshot
    extra = 0


@admin.register(Technology)
class TechnologyAdmin(admin.ModelAdmin):
    search_fields = ("name",)


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("mission_number", "title", "category", "development_status", "is_published", "is_featured", "needs_review")
    list_editable = ("is_published", "is_featured")
    list_filter = ("is_published", "is_featured", "development_status", "needs_review", "category")
    search_fields = ("title", "summary", "description")
    prepopulated_fields = {"slug": ("title",)}
    filter_horizontal = ("technologies",)
    inlines = [ScreenshotInline]
    actions = ["publish", "unpublish"]
    fieldsets = (
        ("Mission", {"fields": ("mission_number", "title", "slug", "category", "display_order")}),
        ("Content", {"fields": ("summary", "description", "problem", "features", "technologies")}),
        ("Links", {"fields": ("github_url", "live_url", "case_study_url"), "description": "Leave blank when unknown — blank links are hidden."}),
        ("Media", {"fields": ("cover_image",)}),
        ("Publication", {"fields": ("development_status", "is_featured", "is_published", "needs_review")}),
    )

    @admin.action(description="Publish selected projects")
    def publish(self, request, queryset):
        queryset.update(is_published=True)

    @admin.action(description="Unpublish selected projects")
    def unpublish(self, request, queryset):
        queryset.update(is_published=False)
