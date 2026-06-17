import os
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings, env_msg, env_loaded
from app.routers import chat, documents, subjects, planner, exam, analytics
from app.database import connect_to_mongo, close_mongo_connection

# Configure logging
logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler."""
    # Startup
    logger.info("Starting Academic Guide AI Backend...")
    logger.info(f"Environment Status: {env_msg}")
    os.makedirs(settings.upload_dir, exist_ok=True)
    logger.info(f"Upload directory: {settings.upload_dir}")
    logger.info(f"Gemini Model: {settings.gemini_model}")

    # Log GEMINI_API_KEY status with masking
    api_key = settings.gemini_api_key
    if api_key:
        masked_key = api_key[:6] + "..." + api_key[-4:] if len(api_key) > 10 else api_key[:6] + "..."
        logger.info(f"GEMINI_API_KEY is configured: {masked_key} (length: {len(api_key)})")
    else:
        logger.warning("⚠️  GEMINI_API_KEY is NOT configured (empty or missing).")

    if not api_key or api_key == "YOUR_API_KEY":
        logger.warning(
            "⚠️  GEMINI_API_KEY is not configured or is set to default 'YOUR_API_KEY'. "
            "AI features will not work. Set it in your .env file or environment variables."
        )
    else:
        # Validate Gemini API connectivity on startup
        try:
            from app.services.ai_service import validate_gemini_connectivity
            import asyncio
            logger.info("Validating Gemini API connectivity with a test request...")
            success, test_msg = await asyncio.wait_for(validate_gemini_connectivity(), timeout=10.0)
            if success:
                logger.info(f"✅ Gemini API connectivity test PASSED: {test_msg}")
            else:
                logger.error(f"❌ Gemini API connectivity test FAILED: {test_msg}")
        except asyncio.TimeoutError:
            logger.error("❌ Gemini API connectivity test FAILED: Timeout after 10.0 seconds")
        except Exception as e:
            logger.error(f"❌ Gemini API connectivity test FAILED: Unexpected error: {e}")

    # Connect to MongoDB
    await connect_to_mongo()

    # Initialize vector store connection
    try:
        from app.services.vector_store import get_collection
        collection = get_collection()
        logger.info(f"ChromaDB collection initialized: {collection.count()} existing chunks")
    except Exception as e:
        logger.warning(f"ChromaDB initialization deferred: {e}")

    yield

    # Shutdown
    logger.info("Shutting down Academic Guide AI Backend...")
    await close_mongo_connection()


# Create FastAPI app
app = FastAPI(
    title="Academic Guide AI",
    description="AI-powered learning assistant API with RAG capabilities",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(chat.router, prefix="/api")
app.include_router(documents.router, prefix="/api")
app.include_router(subjects.router, prefix="/api")
app.include_router(planner.router, prefix="/api")
app.include_router(exam.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")


@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "academic-guide-ai",
        "version": "1.0.0",
    }


@app.get("/api/settings")
async def get_settings():
    """Get application settings (non-sensitive)."""
    return {
        "name": "Alex Johnson",
        "email": "alex.johnson@university.edu",
        "gemini_model": settings.gemini_model,
        "notifications_enabled": True,
        "auto_generate_quizzes": True,
    }


@app.put("/api/settings")
async def update_settings(data: dict):
    """Update application settings."""
    # In production, this would persist to a database
    return {"message": "Settings updated", "data": data}
