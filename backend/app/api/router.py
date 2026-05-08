from fastapi import APIRouter

from app.api.endpoints.analysis import router as analysis_router
from app.api.endpoints.health import router as health_router
from app.api.endpoints.threats import router as threats_router
from app.api.endpoints.risk_detection import router as risk_detection_router

api_router = APIRouter()
api_router.include_router(health_router, tags=["health"])
api_router.include_router(analysis_router, prefix="/analyze", tags=["analysis"])
api_router.include_router(threats_router, prefix="/threats", tags=["threats"])
api_router.include_router(risk_detection_router, prefix="/risk", tags=["risk-detection"])
