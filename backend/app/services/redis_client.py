import redis.asyncio as redis

from app.core.config import settings


class RedisService:
    def __init__(self) -> None:
        self.client = redis.from_url(settings.redis_url, decode_responses=True)

    async def ping(self) -> bool:
        return bool(await self.client.ping())


redis_service = RedisService()
