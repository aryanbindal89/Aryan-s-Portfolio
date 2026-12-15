from django.urls import path

from .views import record_event

urlpatterns = [path("analytics/event/", record_event, name="analytics-event")]
