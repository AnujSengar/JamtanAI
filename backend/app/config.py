from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Database configuration
    database_url: str = f"sqlite:///{BACKEND_DIR / 'jamtanai.db'}"
    
    # Data file path
    excel_path: str = str(PROJECT_ROOT / "Data" / "JamtanaiDataSheet.xlsx")
    
    # CORS configuration
    cors_origins: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ]
    
    # Search settings
    max_search_radius_km: float = 50.0


settings = Settings()
