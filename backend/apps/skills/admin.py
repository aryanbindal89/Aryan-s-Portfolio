from django.contrib import admin

from .models import Skill


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ("name", "branch", "status", "display_order", "is_visible")
    list_editable = ("status", "display_order", "is_visible")
    list_filter = ("branch", "status", "is_visible")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}
    filter_horizontal = ("related_projects",)
