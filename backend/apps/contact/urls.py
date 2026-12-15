from django.urls import path

from .views import create_message

urlpatterns = [path("contact/", create_message, name="contact")]
