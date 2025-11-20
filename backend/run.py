import uvicorn

if __name__ == "__main__":
    print("=" * 60)
    print("🚀 Starting NotebookLM Clone API Server")
    print("=" * 60)
    print()
    print("📍 API will be available at: http://localhost:8000")
    print("📚 API Documentation: http://localhost:8000/docs")
    print("🔍 Alternative Docs: http://localhost:8000/redoc")
    print()
    print("Press CTRL+C to stop the server")
    print("=" * 60)
    print()

    uvicorn.run(
        "main:app",              # Module:app_instance
        host="0.0.0.0",          # Listen on all network interfaces
        port=8000,               # Port number
        reload=True,             # Auto-reload on code changes
        log_level="info",        # Logging level
        access_log=True          # Show access logs
    )