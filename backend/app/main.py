import logging
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.database import init_db
from app.routers import auth, user, scan

# =====================================================
# Logging Configuration
# =====================================================
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# =====================================================
# App Initialization
# =====================================================

app = FastAPI(
    title="MalScan Threat Intelligence",
    version="3.1.0",
    description="Production-ready malware detection with XGBoost ML + static analysis",
    docs_url="/docs",
    redoc_url="/redoc"
)

# =====================================================
# CORS Configuration
# =====================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================================================
# Route Includes
# =====================================================

app.include_router(auth.router)
app.include_router(user.router)
app.include_router(scan.router)

# =====================================================
# Startup Events
# =====================================================

@app.on_event("startup")
def startup():
    """Initialize database on startup."""
    logger.info("Initializing MalScan v3.1.0...")
    init_db()
    logger.info("Database initialized successfully")
    logger.info("ML Model loaded (if available)")
    logger.info("MalScan ready for threat analysis")

# =====================================================
# Health Check
# =====================================================

@app.get("/health", tags=["System"])
def health():
    """Health check endpoint."""
    return {
        "status": "operational",
        "version": "3.1.0",
        "service": "MalScan Threat Intelligence API"
    }

# =====================================================
# Error Handling
# =====================================================

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Global exception handler."""
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Check server logs."}
    )

@app.get("/", tags=["Info"])
def root():
    """Root endpoint with API information."""
    return {
        "name": "MalScan Threat Intelligence Platform",
        "version": "3.1.0",
        "description": "Professional malware detection with XGBoost ML + static analysis",
        "endpoints": {
            "docs": "/docs",
            "health": "/health",
            "auth": ["/auth/register", "/auth/login"],
            "scan": ["/scan/upload", "/scan/history", "/scan/stats"],
            "user": ["/user/profile"]
        }
    }

