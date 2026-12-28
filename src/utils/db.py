from sqlalchemy import create_engine, URL
from sqlalchemy.orm import sessionmaker, declarative_base
from src.utils.settings import settings

Base = declarative_base()

DATABASE_URL = URL.create(
    drivername="postgresql+psycopg",
    username=settings.SUPABASE_DB_USER,
    password=settings.SUPABASE_DB_PASSWORD,
    host=settings.SUPABASE_DB_HOST,
    port=settings.SUPABASE_DB_PORT,
    database=settings.SUPABASE_DB_NAME,
    query={"sslmode": "require"},
)

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    connect_args={"prepare_threshold": None},
)

LocalSession = sessionmaker(bind=engine)

def get_db():

    session = LocalSession()

    try:
        yield session

    finally:
        session.close()