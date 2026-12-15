from django.contrib import admin

from .models import Achievement


@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    list_display = ("title", "kind", "organization", "date", "is_visible", "display_order")
    list_editable = ("is_visible", "display_order")
    list_filter = ("kind", "is_visible")
    search_fields = ("title", "organization")
