import logging
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

logger = logging.getLogger(__name__)

class Database:
    client: AsyncIOMotorClient = None

db = Database()

async def connect_to_mongo():
    """Connect to MongoDB."""
    logger.info(f"Connecting to MongoDB at {settings.mongodb_uri}...")
    try:
        db.client = AsyncIOMotorClient(settings.mongodb_uri, serverSelectionTimeoutMS=3000)
        # Test connection
        await db.client.admin.command('ping')
        logger.info("Connected to MongoDB successfully!")
    except Exception as e:
        logger.warning(f"⚠️  MongoDB not available: {e}. App will run with limited persistence.")
        db.client = None

async def close_mongo_connection():
    """Close MongoDB connection."""
    logger.info("Closing MongoDB connection...")
    if db.client:
        db.client.close()
        logger.info("MongoDB connection closed.")

def get_database():
    """Dependency to get the database instance."""
    if not db.client:
        return None
    return db.client[settings.mongodb_name]
