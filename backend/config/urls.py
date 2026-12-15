from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from django.views.decorators.csp import csp_override
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView

from apps.core.views import health

admin.site.site_header = "Beyond The Code — Control Room"
admin.site.site_title = "Aryan Agrawal Portfolio Admin"
admin.site.index_title = "Portfolio content"

# ReDoc is served from a CDN, so only the docs page gets a relaxed policy.
docs_csp = {
    "default-src": ["'self'"],
    "script-src": ["'self'", "https://cdn.jsdelivr.net", "'unsafe-inline'"],
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "font-src": ["'self'", "https://fonts.gstatic.com"],
    "img-src": ["'self'", "data:", "https://cdn.redoc.ly"],
    "worker-src": ["blob:"],
    "connect-src": ["'self'"],
}

api_v1 = [
    path("", include("apps.core.urls")),
    path("", include("apps.profiles.urls")),
    path("", include("apps.projects.urls")),
    path("", include("apps.skills.urls")),
    path("", include("apps.achievements.urls")),
    path("", include("apps.experience.urls")),
    path("", include("apps.contact.urls")),
    path("", include("apps.analytics.urls")),
    path("", include("apps.assistant.urls")),
    path("schema/", SpectacularAPIView.as_view(), name="schema"),
    path("docs/", csp_override(docs_csp)(SpectacularRedocView.as_view(url_name="schema")), name="docs"),
]

urlpatterns = [
    path("health/", health, name="health"),
    path(settings.ADMIN_URL, admin.site.urls),
    path("api/v1/", include(api_v1)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
