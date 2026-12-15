from rest_framework.throttling import AnonRateThrottle


class ContactThrottle(AnonRateThrottle):
    scope = "contact"


class AssistantThrottle(AnonRateThrottle):
    scope = "assistant"


class AnalyticsThrottle(AnonRateThrottle):
    scope = "analytics"
