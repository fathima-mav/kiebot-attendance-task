from rest_framework.routers import (
    DefaultRouter,
)

from .views import OvertimeRequestViewSet


router = DefaultRouter()

router.register(
    "overtime-requests",
    OvertimeRequestViewSet,
    basename="overtime-request",
)

urlpatterns = router.urls