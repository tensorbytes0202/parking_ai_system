from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse
from ai.simulator import ParkingCameraSimulator
import asyncio
import json

router = APIRouter(prefix="/api/camera", tags=["camera"])

# Global simulator instance
simulator_instance = ParkingCameraSimulator()

# Connection manager for dashboard WebSockets
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        # Clean disconnected ones on the fly
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_text(json.dumps(message))
            except Exception:
                disconnected.append(connection)
                
        for conn in disconnected:
            self.disconnect(conn)

manager = ConnectionManager()

# MJPEG stream frame generator
def frame_generator():
    while True:
        try:
            frame = simulator_instance.generate_frame()
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame + b'\r\n')
            # 30-40ms pause for high responsiveness (~25-30 FPS)
            time_to_sleep = 0.04
            import time
            time.sleep(time_to_sleep)
        except Exception as e:
            # Handle potential broken pipe
            break

@router.get("/stream")
def get_live_stream():
    """
    Returns an MJPEG video stream of the security AI CCTV camera.
    Simply load this URL inside an <img> tag in HTML/React.
    """
    return StreamingResponse(
        frame_generator(),
        media_type="multipart/x-mixed-replace; boundary=frame"
    )

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive, listen for any messages from client (optional)
            data = await websocket.receive_text()
            # Respond to client ping
            await websocket.send_text(json.dumps({"type": "pong"}))
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)
