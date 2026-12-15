from django.urls import path

from .views import ask

urlpatterns = [path("assistant/", ask, name="assistant")]
