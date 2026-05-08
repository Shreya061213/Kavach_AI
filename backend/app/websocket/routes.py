import asyncio
import base64
import json
import logging
from typing import Dict

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.ai_services.audio_pipeline import RealtimeAudioPipeline
from app.websocket.manager import realtime_manager

logger = logging.getLogger(__name__)

websocket_router = APIRouter()

# Global registry for active audio pipelines
active_pipelines: Dict[str, RealtimeAudioPipeline] = {}


@websocket_router.websocket("/ws/stream")
async def stream_endpoint(websocket: WebSocket) -> None:
    """Main streaming endpoint for realtime threat analysis."""
    client_id = f"{websocket.client.host}:{websocket.client.port}"
    pipeline = None

    try:
        await websocket.accept()
        logger.info(f"WebSocket connection established for client {client_id}")

        while True:
            message = await websocket.receive_text()
            payload = json.loads(message)
            action = payload.get("action")

            if action == "subscribe":
                await websocket.send_json(
                    {
                        "event": "waveform_state",
                        "channel": "threats.live",
                        "timestamp": "",
                        "payload": {"state": "scanning"},
                    }
                )

            elif action == "start_demo":
                async for event in realtime_manager.mock_stream():
                    await websocket.send_json(event)

            elif action == "stop_demo":
                await websocket.send_json(
                    {
                        "event": "waveform_state",
                        "channel": "threats.live",
                        "timestamp": "",
                        "payload": {"state": "calm"},
                    }
                )

            elif action == "start_audio_stream":
                # Initialize realtime audio pipeline
                pipeline = RealtimeAudioPipeline(websocket)
                active_pipelines[client_id] = pipeline

                # Set known speaker if provided
                known_speaker = payload.get("known_speaker_id")
                if known_speaker:
                    pipeline.set_known_speaker(known_speaker)

                await websocket.send_json(
                    {
                        "event": "audio_stream_started",
                        "channel": "audio.stream",
                        "timestamp": asyncio.get_event_loop().time(),
                        "payload": {"status": "ready"},
                    }
                )
                logger.info(f"Audio stream started for client {client_id}")

            elif action == "audio_chunk":
                if pipeline is None:
                    await websocket.send_json(
                        {
                            "event": "error",
                            "channel": "audio.stream",
                            "timestamp": asyncio.get_event_loop().time(),
                            "payload": {"message": "Audio stream not started. Call start_audio_stream first."},
                        }
                    )
                    continue

                # Decode base64 audio data
                audio_b64 = payload.get("audio_data")
                if not audio_b64:
                    continue

                try:
                    audio_data = base64.b64decode(audio_b64)
                    timestamp = payload.get("timestamp", asyncio.get_event_loop().time())
                    sequence_id = payload.get("sequence_id", 0)

                    # Process audio chunk
                    await pipeline.process_audio_chunk(audio_data, timestamp, sequence_id)

                except Exception as e:
                    logger.error(f"Failed to process audio chunk: {e}")
                    await websocket.send_json(
                        {
                            "event": "error",
                            "channel": "audio.stream",
                            "timestamp": asyncio.get_event_loop().time(),
                            "payload": {"message": f"Audio processing error: {str(e)}"},
                        }
                    )

            elif action == "stop_audio_stream":
                if pipeline:
                    await pipeline.shutdown()
                    if client_id in active_pipelines:
                        del active_pipelines[client_id]
                    pipeline = None

                await websocket.send_json(
                    {
                        "event": "audio_stream_stopped",
                        "channel": "audio.stream",
                        "timestamp": asyncio.get_event_loop().time(),
                        "payload": {"status": "stopped"},
                    }
                )
                logger.info(f"Audio stream stopped for client {client_id}")

            elif action == "request_analysis":
                # Legacy mock response for backward compatibility
                await websocket.send_json(
                    {
                        "event": "ai_coach_message",
                        "channel": "threats.live",
                        "timestamp": "",
                        "payload": {
                            "id": "coach_live",
                            "tone": "calm",
                            "message": "Realtime AI analysis active. Audio stream processing enabled.",
                            "timestamp": asyncio.get_event_loop().time(),
                        },
                    }
                )

    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected for client {client_id}")
    except Exception as e:
        logger.error(f"WebSocket error for client {client_id}: {e}")
    finally:
        # Cleanup
        if pipeline:
            await pipeline.shutdown()
        if client_id in active_pipelines:
            del active_pipelines[client_id]


@websocket_router.websocket("/ws/audio/gateway")
async def audio_gateway_endpoint(websocket: WebSocket) -> None:
    """Dedicated audio gateway for high-throughput streaming."""
    client_id = f"{websocket.client.host}:{websocket.client.port}"
    pipeline = None

    try:
        await websocket.accept()
        logger.info(f"Audio gateway connection established for client {client_id}")

        # Initialize pipeline immediately
        pipeline = RealtimeAudioPipeline(websocket, buffer_size_seconds=3.0)  # Shorter buffer for lower latency
        active_pipelines[client_id] = pipeline

        await websocket.send_json(
            {
                "event": "gateway_ready",
                "channel": "audio.gateway",
                "timestamp": asyncio.get_event_loop().time(),
                "payload": {"status": "ready", "buffer_size_seconds": 3.0},
            }
        )

        while True:
            # Receive binary audio data directly
            audio_data = await websocket.receive_bytes()

            if audio_data:
                timestamp = asyncio.get_event_loop().time()
                # Use a simple sequence counter
                sequence_id = int(timestamp * 1000) % 10000

                await pipeline.process_audio_chunk(audio_data, timestamp, sequence_id)

    except WebSocketDisconnect:
        logger.info(f"Audio gateway disconnected for client {client_id}")
    except Exception as e:
        logger.error(f"Audio gateway error for client {client_id}: {e}")
    finally:
        if pipeline:
            await pipeline.shutdown()
        if client_id in active_pipelines:
            del active_pipelines[client_id]
