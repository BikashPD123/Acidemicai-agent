from pydantic_settings import BaseSettings
from typing import Optional
from pathlib import Path
import os
from dotenv import load_dotenv

# Explicitly load .env and override system environment variables
env_path = Path(__file__).resolve().parent.parent.parent / ".env"
env_loaded = False
env_msg = ""

if env_path.exists():
    load_dotenv(dotenv_path=env_path, override=True)
    env_loaded = True
    env_msg = f"Loaded .env file from path: {env_path.resolve()}"
else:
    alt_path = Path.cwd() / ".env"
    if alt_path.exists():
        load_dotenv(dotenv_path=alt_path, override=True)
        env_loaded = True
        env_path = alt_path
        env_msg = f"Loaded .env file from CWD path: {alt_path.resolve()}"
    else:
        env_msg = f"No .env file found at {env_path.resolve()} or {alt_path.resolve()}. Relying on environment variables."



class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # Google Gemini API
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"

    # MongoDB
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_name: str = "academic_guide"

    # Server
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000

    # CORS
    cors_origins: str = "http://localhost:3000,http://localhost:5173"

    # Uploads
    max_upload_size_mb: int = 50
    upload_dir: str = "./uploads"

    # Logging
    log_level: str = "info"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",")]

    class Config:
        env_file = str(Path(__file__).resolve().parent.parent.parent / ".env")
        env_file_encoding = "utf-8"
        extra = "ignore"


settings = Settings()

# Post-processing: If running inside a Docker container, fix localhost in MongoDB URI
if os.path.exists("/.dockerenv") and "localhost" in settings.mongodb_uri:
    settings.mongodb_uri = settings.mongodb_uri.replace("localhost", "mongodb")

