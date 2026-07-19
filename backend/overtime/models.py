from django.db import models


class OvertimeRequest(models.Model):
    OVERTIME_TYPES = [
        ("Compensatory Off", "Compensatory Off"),
        ("Overtime Pay", "Overtime Pay"),
        ("Both", "Both"),
    ]

    STATUS_CHOICES = [
        ("Approved", "Approved"),
        ("Pending", "Pending"),
        ("Rejected", "Rejected"),
    ]

    from_date = models.DateField()
    to_date = models.DateField()
    request_type = models.CharField(
        max_length=30,
        choices=OVERTIME_TYPES,
    )
    total_requested_hours = models.CharField(
        max_length=10,
        default="00:00",
    )
    total_approved_hours = models.CharField(
        max_length=10,
        default="00:00",
    )
    submitted_date = models.DateField(
        auto_now_add=True,
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="Pending",
    )
    remarks = models.TextField()

    created_at = models.DateTimeField(
        auto_now_add=True,
    )
    updated_at = models.DateTimeField(
        auto_now=True,
    )

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return (
            f"{self.request_type} - "
            f"{self.from_date} to {self.to_date}"
        )


class OvertimeEntry(models.Model):
    SHIFT_CHOICES = [
        ("Morning", "Morning"),
        ("Evening", "Evening"),
        ("Night", "Night"),
    ]

    overtime_request = models.ForeignKey(
        OvertimeRequest,
        on_delete=models.CASCADE,
        related_name="entries",
    )
    date = models.DateField()
    shift = models.CharField(
        max_length=20,
        choices=SHIFT_CHOICES,
    )
    punch_in = models.TimeField()
    punch_out = models.TimeField()
    ot_hours = models.CharField(
        max_length=10,
        default="00:00",
    )

    def __str__(self):
        return (
            f"{self.date} - "
            f"{self.overtime_request.request_type}"
        )