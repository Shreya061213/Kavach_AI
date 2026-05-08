from abc import ABC, abstractmethod

from app.schemas.analysis import ThreatAnalysisResponse


class ThreatAnalyzer(ABC):
    @abstractmethod
    async def analyze(self, content: str, source_id: str) -> ThreatAnalysisResponse:
        raise NotImplementedError
