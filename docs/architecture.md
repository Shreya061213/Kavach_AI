# ShieldSense Phase 1 Architecture

## Why this scales
- Frontend uses route-based feature boundaries and modular Zustand stores.
- Backend separates API, services, websocket gateway, and threat orchestration.
- Websocket contracts are transport-stable, enabling multiple event producers later.
- Redis boundary exists now for future pub/sub fanout without route rewrites.

## Future AI integration points
1. `backend/app/threat_engine/interfaces.py` defines analyzer contracts.
2. `backend/app/threat_engine/orchestrator.py` becomes signal fusion coordinator.
3. `ai/*` packages hold model-specific runtime adapters.
4. Websocket manager broadcasts fused signals to subscribed clients.

## Realtime event shape
```json
{
  "id": "uuid",
  "event": "threat.update",
  "channel": "threats.live",
  "timestamp": "ISO-8601",
  "payload": {
    "id": "evt_1",
    "source": "sms",
    "message": "Urgency spike detected",
    "score": 68,
    "level": "high"
  }
}
```
