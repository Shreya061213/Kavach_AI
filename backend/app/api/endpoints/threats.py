from fastapi import APIRouter

router = APIRouter()


@router.get("/feed")
async def feed() -> dict:
    return {
        "items": [
            {"id": "evt_1", "source": "sms", "score": 74, "message": "Urgent KYC verification bait"},
            {"id": "evt_2", "source": "call", "score": 62, "message": "Authority impersonation cues"},
        ],
        "mode": "mock",
    }
