from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import settings
from app.core.logging import configure_logging, get_logger
from app.websocket.routes import websocket_router

configure_logging(settings.log_level)
logger = get_logger("app.main")


@asynccontextmanager
async def lifespan(_: FastAPI):
    logger.info("ShieldSense gateway starting", extra={"env": settings.app_env})
    yield
    logger.info("ShieldSense gateway shutting down")


app = FastAPI(
    title="ShieldSense Gateway",
    description="Realtime AI cybersecurity gateway foundation",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")
app.include_router(websocket_router)


@app.get("/")
async def root() -> dict[str, str]:
    return {
        "name": "ShieldSense",
        "tagline": "Truecaller blocks numbers. ShieldSense blocks manipulation.",
        "mode": "phase-2-intelligence",
    }

from app.websocket.audio_gateway import router as audio_gateway_router
app.include_router(audio_gateway_router)
