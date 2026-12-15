import logging

from django.conf import settings
from django.core.mail import send_mail

from .models import ContactMessage

logger = logging.getLogger(__name__)


def notify_owner(message: ContactMessage) -> None:
    """Send an optional notification email. Failures never break the request."""
    if not settings.CONTACT_NOTIFY_EMAIL:
        return
    try:
        send_mail(
            subject=f"[Portfolio] {message.subject}"[:150],
            message=f"From: {message.name} <{message.email}>\n\n{message.message}",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[settings.CONTACT_NOTIFY_EMAIL],
            fail_silently=False,
        )
    except Exception:  # pragma: no cover - depends on SMTP availability
        logger.warning("Contact notification email failed", exc_info=True)
