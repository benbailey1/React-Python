from contextlib import asynccontextmanager
from datetime import datetime

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.routing import APIRoute

from api.routes import router
from config import settings
from services.storage_service import storage


# Lifespan context manager
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown events"""
    # Startup
    print(f"Starting {settings.APP_NAME} v{settings.APP_VERSION}")
    print(f"Storage initialized: {storage.get_stats()}")
    
    # ✅ ADD THIS DEBUG OUTPUT
    print("\n" + "=" * 60)
    print("Registered Routes:")
    for route in app.routes:
        if isinstance(route, APIRoute):
            method = list(route.methods)[0] if route.methods else "GET"
            print(f"  {method:6s} {route.path}")
    print("=" * 60 + "\n")
    
    yield
    
    # Shutdown
    print("Shutting down application...")

# Initialize FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="A NotebookLM clone - document Q&A with LLM",
    lifespan=lifespan
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================ Add Routes ====================
app.include_router(router, prefix="/api")

# ================ Basic endpoints ================ 

@app.get("/")
async def root():
    """Root endpoint - basic info"""
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "docs": "/docs",
        "api": "/api"
    }

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "app_name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "timestamp": datetime.now().isoformat(),
        "storage_stats": storage.get_stats()
    }

# Exception Handlers
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler"""
    return {
        "error": "Internal server error",
        "detail": str(exc) if settings.DEBUG else "An error occurred",
        "timestamp": datetime.now().isoformat()
    }
