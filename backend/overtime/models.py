from django.core.exceptions import ValidationError
from django.db import models


class OvertimeRequest(models.Model):
    class RequestType(models.TextChoices):
        COMPENSATORY_OFF = (
            "compensatory_off",
            "Compensatory Off",
        )
        OVERTIME_PAY = (
            "overtime_pay",
            "Overtime Pay",
        )
        BOTH = (
            "both",
            "Both",
        )

    class Status(models.TextChoices):
        APPROVED = "approved", "Approved"
        PENDING = "pending", "Pending"
        REJECTED = "rejected", "Rejected"

    request_type = models.CharField(
        max_length=30,
        choices=RequestType.choices,
    )

    from_date = models.DateField()
    to_date = models.DateField()

    total_requested_minutes = models.PositiveIntegerField(
        default=0,
    )
    total_approved_minutes = models.PositiveIntegerField(
        default=0,
    )

    submitted_date = models.DateTimeField(auto_now_add=True)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )

    remarks = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-submitted_date"]

    def clean(self):
        if self.to_date < self.from_date:
            raise ValidationError(
                {
                    "to_date": (
                        "To date cannot be before from date."
                    )
                }
            )

        if not self.remarks.strip():
            raise ValidationError(
                {"remarks": "Remarks are required."}
            )

    def __str__(self):
        return (
            f"{self.get_request_type_display()} - "
            f"{self.from_date} to {self.to_date}"
        )


class OvertimeEntry(models.Model):
    overtime_request = models.ForeignKey(
        OvertimeRequest,
        related_name="entries",
        on_delete=models.CASCADE,
    )

    date = models.DateField()
    shift = models.CharField(max_length=100)
    punch_in = models.TimeField()
    punch_out = models.TimeField()

    ot_minutes = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["date"]

    def __str__(self):
        return f"{self.date} - {self.ot_minutes} minutes"