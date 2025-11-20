import os

from dotenv import load_dotenv

# Load env vars from .env file
load_dotenv()


class Settings:
    """App settings and config"""

    # API Config
    APP_NAME: str = "NotebookLM Clone"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    # CORS Settings
    CORS_ORIGINS: list = ["http://localhost:5173", "http://127.0.0.1.5173"]

    # OpenAI Config
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")

    # File upload settings
    MAX_FILE_SIZE: int = 10 * 1024 * 1024  # 10 MB
    ALLOWED_EXTENSIONS: set = {".txt", ".md", ".pdf"}

    # LLM Settings
    LLM_MODEL: str = "gpt-4o-mini"
    LLM_TEMPERATURE: float = 0.7
    MAX_TOKENS: int = 1000


# Instantiate settings
settings = Settings()
