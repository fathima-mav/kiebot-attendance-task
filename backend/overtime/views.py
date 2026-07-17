from django.db import transaction
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import OvertimeRequest
from .serializers import OvertimeRequestSerializer


class OvertimeRequestViewSet(viewsets.ModelViewSet):
    queryset = (
        OvertimeRequest.objects
        .prefetch_related("entries")
        .all()
    )

    serializer_class = OvertimeRequestSerializer

    filterset_fields = [
        "status",
        "request_type",
    ]

    ordering_fields = [
        "from_date",
        "to_date",
        "submitted_date",
        "total_requested_minutes",
    ]

    def get_queryset(self):
        queryset = super().get_queryset()

        start_date = self.request.query_params.get(
            "start_date"
        )
        end_date = self.request.query_params.get(
            "end_date"
        )

        if start_date:
            queryset = queryset.filter(
                to_date__gte=start_date
            )

        if end_date:
            queryset = queryset.filter(
                from_date__lte=end_date
            )

        return queryset

    @action(
        detail=False,
        methods=["post"],
        url_path="bulk",
    )
    def bulk(self, request):
        requests_data = request.data.get("requests")

        if (
            not isinstance(requests_data, list)
            or not requests_data
        ):
            return Response(
                {
                    "requests": (
                        "Provide a non-empty list "
                        "of requests."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = self.get_serializer(
            data=requests_data,
            many=True,
        )

        serializer.is_valid(raise_exception=True)

        with transaction.atomic():
            serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )

    @action(
        detail=False,
        methods=["get"],
        url_path="my-approvals",
    )
    def my_approvals(self, request):
        queryset = self.filter_queryset(
            self.get_queryset()
        )

        page = self.paginate_queryset(queryset)

        if page is not None:
            serializer = self.get_serializer(
                page,
                many=True,
            )
            return self.get_paginated_response(
                serializer.data
            )

        serializer = self.get_serializer(
            queryset,
            many=True,
        )

        return Response(serializer.data)