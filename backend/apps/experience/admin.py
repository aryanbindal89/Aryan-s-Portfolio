from django.contrib import admin

from .models import Community, Experience, TimelineEvent


@admin.register(Experience)
class ExperienceAdmin(admin.ModelAdmin):
    list_display = ("role", "organization", "start_date", "end_date", "is_visible")
    list_editable = ("is_visible",)


@admin.register(Community)
class CommunityAdmin(admin.ModelAdmin):
    list_display = ("name", "role", "display_order", "is_visible")
    list_editable = ("display_order", "is_visible")


@admin.register(TimelineEvent)
class TimelineEventAdmin(admin.ModelAdmin):
    list_display = ("title", "date", "date_label", "display_order", "is_visible")
    list_editable = ("display_order", "is_visible")
