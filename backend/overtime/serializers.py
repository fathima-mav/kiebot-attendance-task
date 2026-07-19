from rest_framework import serializers

from .models import (
    OvertimeEntry,
    OvertimeRequest,
)


class OvertimeEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = OvertimeEntry
        fields = [
            "id",
            "date",
            "shift",
            "punch_in",
            "punch_out",
            "ot_hours",
        ]
        read_only_fields = ["id"]


class OvertimeRequestSerializer(
    serializers.ModelSerializer
):
    entries = OvertimeEntrySerializer(
        many=True,
    )

    class Meta:
        model = OvertimeRequest
        fields = [
            "id",
            "from_date",
            "to_date",
            "request_type",
            "total_requested_hours",
            "total_approved_hours",
            "submitted_date",
            "status",
            "remarks",
            "entries",
        ]

        read_only_fields = [
            "id",
            "submitted_date",
            "status",
            "total_approved_hours",
        ]

    def validate(self, attrs):
        from_date = attrs.get("from_date")
        to_date = attrs.get("to_date")
        remarks = attrs.get("remarks", "").strip()

        if from_date and to_date:
            if to_date < from_date:
                raise serializers.ValidationError(
                    {
                        "to_date": (
                            "To date cannot be before "
                            "from date."
                        )
                    }
                )

        if not remarks:
            raise serializers.ValidationError(
                {
                    "remarks": (
                        "Remarks are mandatory."
                    )
                }
            )

        return attrs

    def create(self, validated_data):
        entries_data = validated_data.pop(
            "entries",
        )

        overtime_request = (
            OvertimeRequest.objects.create(
                **validated_data
            )
        )

        OvertimeEntry.objects.bulk_create(
            [
                OvertimeEntry(
                    overtime_request=overtime_request,
                    **entry_data,
                )
                for entry_data in entries_data
            ]
        )

        return overtime_request