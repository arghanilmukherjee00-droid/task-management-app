from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    DB_CONNECTION: str | None = None
    SECRET_KEY: str
    ALGORITHM: str
    EXP_TIME: int 
    APP_PASSWORD: str
    SUPABASE_DB_HOST: str
    SUPABASE_DB_PORT: int 
    SUPABASE_DB_NAME: str
    SUPABASE_DB_USER: str
    SUPABASE_DB_PASSWORD: str 

settings = Settings()