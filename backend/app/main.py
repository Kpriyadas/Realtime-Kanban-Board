import sys
import os
import logging

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import socketio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base, SessionLocal

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(name)s | %(levelname)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("kanban.main")

from app.routes import auth, boards, lists, tasks

sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")
app = FastAPI(title="Kanban Board API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(boards.router)
app.include_router(lists.router)
app.include_router(tasks.router)


@sio.event
async def connect(sid, environ):
    logger.info(f"Socket connected | sid={sid}")


@sio.event
async def disconnect(sid):
    logger.info(f"Socket disconnected | sid={sid}")


@sio.event
async def join_board(sid, data):
    board_id = data.get("board_id")
    sio.enter_room(sid, f"board_{board_id}")
    logger.info(f"Client joined board | sid={sid} board_id={board_id}")
    await sio.emit("user_joined", {"sid": sid}, room=f"board_{board_id}")


@sio.event
async def leave_board(sid, data):
    board_id = data.get("board_id")
    sio.leave_room(sid, f"board_{board_id}")
    logger.info(f"Client left board | sid={sid} board_id={board_id}")


@sio.event
async def task_created(sid, data):
    board_id = data.get("board_id")
    logger.info(f"Task created broadcast | board_id={board_id} data={data}")
    await sio.emit("task:created", data, room=f"board_{board_id}", skip_sid=sid)


@sio.event
async def task_updated(sid, data):
    board_id = data.get("board_id")
    logger.info(f"Task updated broadcast | board_id={board_id} data={data}")
    await sio.emit("task:updated", data, room=f"board_{board_id}", skip_sid=sid)


@sio.event
async def task_moved(sid, data):
    board_id = data.get("board_id")
    logger.info(f"Task moved broadcast | board_id={board_id} data={data}")
    await sio.emit("task:moved", data, room=f"board_{board_id}", skip_sid=sid)


@sio.event
async def task_deleted(sid, data):
    board_id = data.get("board_id")
    logger.info(f"Task deleted broadcast | board_id={board_id} task_id={data.get('task_id')}")
    await sio.emit("task:deleted", data, room=f"board_{board_id}", skip_sid=sid)


@sio.event
async def list_created(sid, data):
    board_id = data.get("board_id")
    logger.info(f"List created broadcast | board_id={board_id} data={data}")
    await sio.emit("list:created", data, room=f"board_{board_id}", skip_sid=sid)


@sio.event
async def list_updated(sid, data):
    board_id = data.get("board_id")
    logger.info(f"List updated broadcast | board_id={board_id} data={data}")
    await sio.emit("list:updated", data, room=f"board_{board_id}", skip_sid=sid)


@sio.event
async def list_deleted(sid, data):
    board_id = data.get("board_id")
    logger.info(f"List deleted broadcast | board_id={board_id} data={data}")
    await sio.emit("list:deleted", data, room=f"board_{board_id}", skip_sid=sid)


socket_app = socketio.ASGIApp(sio, app)


@app.on_event("startup")
def on_startup():
    logger.info("Starting Kanban Board API server...")
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables verified/created successfully")
