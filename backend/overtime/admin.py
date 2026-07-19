from django.contrib import admin

from .models import (
    OvertimeEntry,
    OvertimeRequest,
)


class OvertimeEntryInline(admin.TabularInline):
    model = OvertimeEntry
    extra = 0


@admin.register(OvertimeRequest)
class OvertimeRequestAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "request_type",
        "from_date",
        "to_date",
        "total_requested_hours",
        "total_approved_hours",
        "status",
        "submitted_date",
    ]

    list_filter = [
        "status",
        "request_type",
    ]

    search_fields = [
        "remarks",
    ]

    inlines = [
        OvertimeEntryInline,
    ]


@admin.register(OvertimeEntry)
class OvertimeEntryAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "overtime_request",
        "date",
        "shift",
        "punch_in",
        "punch_out",
        "ot_hours",
    ]