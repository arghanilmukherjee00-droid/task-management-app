from fastapi import FastAPI
from src.utils.db import Base, engine
from src.tasks.routers import task_routes
from src.user.routers import user_routes 
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(engine)

app = FastAPI(title="This is my task-manager-app")
app.include_router(task_routes)
app.include_router(user_routes)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)