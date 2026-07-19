from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters, viewsets

from .models import OvertimeRequest
from .serializers import OvertimeRequestSerializer


class OvertimeRequestViewSet(viewsets.ModelViewSet):
    queryset = (
        OvertimeRequest.objects
        .prefetch_related("entries")
        .all()
    )

    serializer_class = OvertimeRequestSerializer

    filter_backends = [
        DjangoFilterBackend,
        filters.OrderingFilter,
    ]

    filterset_fields = [
        "status",
        "request_type",
        "from_date",
        "to_date",
    ]

    ordering_fields = [
        "submitted_date",
        "from_date",
        "to_date",
        "created_at",
    ]

    ordering = ["-created_at"]