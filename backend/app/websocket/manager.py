import asyncio
from collections.abc import AsyncGenerator
from datetime import datetime, timezone

from app.threat_engine.realtime_simulator import mock_realtime_engine
from app.websocket.events import build_event


class RealtimeManager:
    async def mock_stream(self) -> AsyncGenerator[dict, None]:
        for idx, frame in enumerate(mock_realtime_engine.demo_script, start=1):
            await asyncio.sleep(1.1)
            now = datetime.now(timezone.utc).isoformat()
            score, level = mock_realtime_engine.score_frame(frame)

            yield build_event(
                "transcript_update",
                "threats.live",
                {
                    "id": f"tr_{idx}",
                    "speaker": frame.speaker,
                    "text": frame.text,
                    "confidence": 0.91,
                    "timestamp": now,
                },
            )
            yield build_event(
                "threat.update",
                "threats.live",
                {"id": f"th_{idx}", "source": "call", "message": "Manipulation signals escalating", "score": score, "level": level, "timestamp": now},
            )
            yield build_event("waveform_state", "threats.live", {"state": "danger" if score >= 70 else "scanning"})

            if frame.deepfake_risk >= 55:
                yield build_event(
                    "deepfake_alert",
                    "threats.live",
                    {"id": f"df_{idx}", "risk": frame.deepfake_risk, "message": "Synthetic voice markers detected", "timestamp": now},
                )
            if score >= 60:
                yield build_event(
                    "ai_coach_message",
                    "threats.live",
                    {"id": f"coach_{idx}", "tone": "warning", "message": "Do not share OTP or PIN. End the call and verify through official channels.", "timestamp": now},
                )
        yield build_event("waveform_state", "threats.live", {"state": "calm"})
        yield build_event("demo_complete", "threats.live", {"status": "done"})


realtime_manager = RealtimeManager()
