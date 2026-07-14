import os

class Settings:
    PROJECT_NAME: str = "AI HR Copilot Backend"
    API_V1_STR: str = "/api"
    
    # Auth
    SECRET_KEY: str = os.getenv("SECRET_KEY", "supersecretjwtkeyforaihrcopilot2026")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # DB
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./hr_copilot.db")
    
    # AI Keys
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    CLAUDE_API_KEY: str = os.getenv("CLAUDE_API_KEY", "")
    
    # Engines
    DEFAULT_LLM: str = "Gemini 2.5"
    VECTOR_DB: str = "FAISS (In-Memory)"

settings = Settings()
