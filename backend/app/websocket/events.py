from datetime import datetime, timezone
from uuid import uuid4


def build_event(event: str, channel: str, payload: dict) -> dict:
    return {
        "id": str(uuid4()),
        "event": event,
        "channel": channel,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "payload": payload,
    }
