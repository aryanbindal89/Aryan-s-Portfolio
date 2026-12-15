from django.urls import path

from . import views

urlpatterns = [
    path("settings/", views.site_settings, name="site-settings"),
    path("portfolio/", views.portfolio_bundle, name="portfolio-bundle"),
]
