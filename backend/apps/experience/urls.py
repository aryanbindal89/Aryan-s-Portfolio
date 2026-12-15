from rest_framework.routers import SimpleRouter

from .views import CommunityViewSet, ExperienceViewSet, TimelineViewSet

router = SimpleRouter()
router.register("experience", ExperienceViewSet, basename="experience")
router.register("community", CommunityViewSet, basename="community")
router.register("timeline", TimelineViewSet, basename="timeline")
urlpatterns = router.urls
