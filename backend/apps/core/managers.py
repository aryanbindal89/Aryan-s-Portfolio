from django.db import models


class PublicQuerySet(models.QuerySet):
    """Querysets whose ``public()`` returns only content approved for visitors."""

    visibility_field = "is_visible"

    def public(self):
        return self.filter(**{self.visibility_field: True})


class PublishedQuerySet(PublicQuerySet):
    visibility_field = "is_published"
