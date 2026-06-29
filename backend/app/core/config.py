from pydantic_settings import BaseSettings
from pathlib import Path

class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./malscan.db"
    SECRET_KEY: str = "change-me-min-32-chars-random-string-here"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    MAX_FILE_SIZE_MB: int = 50
    VIRUSTOTAL_API_KEY: str = ""
    model_config = {"env_file": ".env", "extra": "ignore"}

    @property
    def MAX_BYTES(self): return self.MAX_FILE_SIZE_MB * 1024 * 1024

settings = Settings()
