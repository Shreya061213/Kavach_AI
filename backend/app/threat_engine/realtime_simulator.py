from dataclasses import dataclass


@dataclass
class DemoFrame:
    speaker: str
    text: str
    urgency: int
    otp_signal: int
    authority_signal: int
    fear_signal: int
    deepfake_risk: int


class MockRealtimeThreatEngine:
    def __init__(self) -> None:
        self.demo_script: list[DemoFrame] = [
            DemoFrame(
                speaker="caller",
                text="Hello, this is from National Bank fraud desk. Your account is blocked right now.",
                urgency=24,
                otp_signal=6,
                authority_signal=18,
                fear_signal=14,
                deepfake_risk=22,
            ),
            DemoFrame(
                speaker="caller",
                text="To avoid legal freeze, share your OTP immediately so we can secure your funds.",
                urgency=34,
                otp_signal=32,
                authority_signal=20,
                fear_signal=26,
                deepfake_risk=44,
            ),
            DemoFrame(
                speaker="caller",
                text="Cyber police already flagged your PAN. If you delay, an FIR will be filed today.",
                urgency=28,
                otp_signal=10,
                authority_signal=34,
                fear_signal=36,
                deepfake_risk=62,
            ),
            DemoFrame(
                speaker="caller",
                text="Trust me, I am a certified officer. Confirm card PIN and OTP now to stop arrest action.",
                urgency=32,
                otp_signal=38,
                authority_signal=26,
                fear_signal=40,
                deepfake_risk=78,
            ),
            DemoFrame(
                speaker="caller",
                text="Beta, this is mom. I am in an emergency and calling from an AI-routed number. Send UPI now.",
                urgency=36,
                otp_signal=14,
                authority_signal=8,
                fear_signal=29,
                deepfake_risk=88,
            ),
            DemoFrame(
                speaker="caller",
                text="This is AI customer care verification bot. Speak your ATM PIN and one-time passcode clearly.",
                urgency=30,
                otp_signal=42,
                authority_signal=14,
                fear_signal=18,
                deepfake_risk=72,
            ),
        ]

    def score_frame(self, frame: DemoFrame) -> tuple[int, str]:
        score = min(
            99,
            12
            + frame.urgency * 0.35
            + frame.otp_signal * 0.9
            + frame.authority_signal * 0.7
            + frame.fear_signal * 0.8
            + frame.deepfake_risk * 0.3,
        )
        level = "critical" if score >= 80 else "high" if score >= 60 else "medium" if score >= 40 else "low"
        return int(score), level


mock_realtime_engine = MockRealtimeThreatEngine()
