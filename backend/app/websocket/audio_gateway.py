import asyncio
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.websocket.socket_manager import socket_manager
# from app.scoring.fusion_engine import fusion_engine
# from app.ai.whisper_engine import whisper_engine
# from app.ai.wav2vec_engine import wav2vec_engine

router = APIRouter()

@router.websocket("/ws/audio/gateway/{client_id}")
async def audio_gateway(websocket: WebSocket, client_id: str):
    """
    The main realtime entry point for ShieldSense Intelligence Pipeline.
    Accepts continuous binary audio chunks (500ms - 1000ms) or JSON events.
    Routes audio simultaneously to Speech-to-Text and Voice Authenticity engines.
    """
    await socket_manager.connect(websocket, client_id)
    try:
        while True:
            # We accept both text and bytes. Bytes = Audio Chunks. Text = Commands.
            message = await websocket.receive()
            
            if "bytes" in message:
                audio_chunk = message["bytes"]
                # Store in rolling buffer
                socket_manager.audio_buffers[client_id].append(audio_chunk)
                
                # In a real system, we'd trigger asyncio.gather() to process parallel pipelines:
                # 1. whisper_engine.process_chunk(audio_chunk)
                # 2. wav2vec_engine.analyze_deepfake(audio_chunk)
                # 3. speaker_verifier.verify_trusted(audio_chunk)
                # For our simulated demo, the frontend drives the mock data, so we just ack.
                
                # Optional: Send waveform status back
                await socket_manager.send_event(client_id, "waveform_state", {"status": "receiving"})
                
            elif "text" in message:
                import json
                data = json.loads(message["text"])
                event_type = data.get("type")
                
                if event_type == "start_demo":
                    await socket_manager.send_event(client_id, "system_alert", {"message": "Demo initialized."})
                elif event_type == "request_analysis":
                    # Manually trigger threat fusion
                    pass
                
    except WebSocketDisconnect:
        socket_manager.disconnect(client_id)
