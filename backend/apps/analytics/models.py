from django.db import models


class DailyEventCount(models.Model):
    """Anonymous, aggregated counters. No IP addresses, user agents or identifiers."""

    name = models.CharField(max_length=40)
    day = models.DateField()
    count = models.PositiveIntegerField(default=0)

    class Meta:
        unique_together = ("name", "day")
        ordering = ["-day", "name"]

    def __str__(self) -> str:
        return f"{self.day} {self.name}: {self.count}"
