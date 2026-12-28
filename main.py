from fastapi import FastAPI
from src.utils.db import Base, engine
from src.tasks.routers import task_routes
from src.user.routers import user_routes 

Base.metadata.create_all(engine)

app = FastAPI(title="This is my task-manager-app")
app.include_router(task_routes)
app.include_router(user_routes)