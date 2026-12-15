"""Upload validation shared by every app that accepts files from the admin."""
from __future__ import annotations

from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator
from django.utils.deconstruct import deconstructible

IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"]
DOCUMENT_EXTENSIONS = ["pdf"]
CERTIFICATE_EXTENSIONS = ["pdf", "jpg", "jpeg", "png", "webp"]

_SIGNATURES = {
    "pdf": [b"%PDF"],
    "png": [b"\x89PNG\r\n\x1a\n"],
    "jpg": [b"\xff\xd8\xff"],
    "jpeg": [b"\xff\xd8\xff"],
    "webp": [b"RIFF"],
}


@deconstructible
class MaxFileSize:
    def __init__(self, megabytes: int) -> None:
        self.megabytes = megabytes

    def __call__(self, file) -> None:
        if file.size > self.megabytes * 1024 * 1024:
            raise ValidationError(f"File must be {self.megabytes} MB or smaller.")

    def __eq__(self, other) -> bool:
        return isinstance(other, MaxFileSize) and other.megabytes == self.megabytes


max_size = MaxFileSize


def validate_signature(file) -> None:
    """Reject files whose leading bytes do not match their extension."""
    name = getattr(file, "name", "") or ""
    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    signatures = _SIGNATURES.get(ext)
    if not signatures:
        return
    position = file.tell() if hasattr(file, "tell") else 0
    try:
        file.seek(0)
        head = file.read(12)
    finally:
        file.seek(position)
    if isinstance(head, str):
        head = head.encode()
    if not any(head.startswith(sig) for sig in signatures):
        raise ValidationError("File content does not match its extension.")


image_validators = [FileExtensionValidator(IMAGE_EXTENSIONS), max_size(4), validate_signature]
resume_validators = [FileExtensionValidator(DOCUMENT_EXTENSIONS), max_size(5), validate_signature]
certificate_validators = [FileExtensionValidator(CERTIFICATE_EXTENSIONS), max_size(5), validate_signature]
