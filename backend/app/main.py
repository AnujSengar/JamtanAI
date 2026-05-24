from pathlib import Path

from fastapi import APIRouter, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.config import settings
from app.database import engine, get_db
from app.database import Base
from app.routers import drugs
from app.schemas import HealthResponse

app = FastAPI(title="PharmFind", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

health_router = APIRouter(prefix="/api", tags=["health"])


@health_router.get("/health", response_model=HealthResponse)
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return HealthResponse(status="ok", database="connected")


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


app.include_router(health_router)
app.include_router(drugs.router)


# Serve frontend static files in production
static_dir = Path(__file__).parent.parent.parent / "static"
if static_dir.exists():
    app.mount("/", StaticFiles(directory=str(static_dir), html=True), name="static")
else:
    # Fallback if static files don't exist (development mode)
    @app.get("/", include_in_schema=False)
    async def root():
        return {"message": "JamTanai API is running. Frontend not available in development mode.", "api_docs": "/docs"}
