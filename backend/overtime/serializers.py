from django.db import transaction
from rest_framework import serializers

from .models import OvertimeEntry, OvertimeRequest


class OvertimeEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = OvertimeEntry
        fields = [
            "id",
            "date",
            "shift",
            "punch_in",
            "punch_out",
            "ot_minutes",
        ]
        read_only_fields = ["id"]

    def validate(self, attrs):
        punch_in = attrs.get("punch_in")
        punch_out = attrs.get("punch_out")

        if punch_in and punch_out and punch_out <= punch_in:
            raise serializers.ValidationError(
                {
                    "punch_out": (
                        "Punch out must be later "
                        "than punch in."
                    )
                }
            )

        return attrs


class OvertimeRequestSerializer(
    serializers.ModelSerializer
):
    entries = OvertimeEntrySerializer(many=True)

    request_type_display = serializers.CharField(
        source="get_request_type_display",
        read_only=True,
    )

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    class Meta:
        model = OvertimeRequest
        fields = [
            "id",
            "request_type",
            "request_type_display",
            "from_date",
            "to_date",
            "total_requested_minutes",
            "total_approved_minutes",
            "submitted_date",
            "status",
            "status_display",
            "remarks",
            "entries",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "total_requested_minutes",
            "total_approved_minutes",
            "submitted_date",
            "status",
            "created_at",
            "updated_at",
        ]

    def validate_remarks(self, value):
        cleaned_value = value.strip()

        if not cleaned_value:
            raise serializers.ValidationError(
                "Remarks are required."
            )

        return cleaned_value

    def validate(self, attrs):
        from_date = attrs.get("from_date")
        to_date = attrs.get("to_date")
        entries = attrs.get("entries", [])

        if from_date and to_date and to_date < from_date:
            raise serializers.ValidationError(
                {
                    "to_date": (
                        "To date cannot be before "
                        "from date."
                    )
                }
            )

        if not entries:
            raise serializers.ValidationError(
                {
                    "entries": (
                        "At least one overtime entry "
                        "is required."
                    )
                }
            )

        for entry in entries:
            entry_date = entry["date"]

            if not from_date <= entry_date <= to_date:
                raise serializers.ValidationError(
                    {
                        "entries": (
                            f"{entry_date} is outside "
                            "the selected date range."
                        )
                    }
                )

        return attrs

    @transaction.atomic
    def create(self, validated_data):
        entries_data = validated_data.pop("entries")

        total_minutes = sum(
            entry["ot_minutes"]
            for entry in entries_data
        )

        overtime_request = OvertimeRequest.objects.create(
            total_requested_minutes=total_minutes,
            **validated_data,
        )

        OvertimeEntry.objects.bulk_create(
            [
                OvertimeEntry(
                    overtime_request=overtime_request,
                    **entry,
                )
                for entry in entries_data
            ]
        )

        return overtime_request