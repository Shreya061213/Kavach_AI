import asyncio
from typing import Dict, Any, List

class WebSocketManager:
    """
    Manages active WebSocket connections for the realtime audio and intelligence stream.
    """
    def __init__(self):
        # Maps connection_id -> WebSocket
        self.active_connections: Dict[str, Any] = {}
        # Buffer for audio chunks per connection
        self.audio_buffers: Dict[str, List[bytes]] = {}
    
    async def connect(self, websocket: Any, connection_id: str):
        await websocket.accept()
        self.active_connections[connection_id] = websocket
        self.audio_buffers[connection_id] = []
        print(f"Client {connection_id} connected to Intelligence Gateway.")

    def disconnect(self, connection_id: str):
        if connection_id in self.active_connections:
            del self.active_connections[connection_id]
        if connection_id in self.audio_buffers:
            del self.audio_buffers[connection_id]
        print(f"Client {connection_id} disconnected.")

    async def send_event(self, connection_id: str, event_type: str, payload: dict):
        if connection_id in self.active_connections:
            ws = self.active_connections[connection_id]
            try:
                await ws.send_json({"type": event_type, "payload": payload})
            except Exception as e:
                print(f"Error sending to {connection_id}: {e}")
                self.disconnect(connection_id)

socket_manager = WebSocketManager()
