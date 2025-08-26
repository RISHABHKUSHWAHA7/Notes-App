from pydantic_settings import BaseSettings
from pydantic import Field

class Settings(BaseSettings):
    SECRET_KEY: str = Field("dev_secret_key", env="SECRET_KEY")
    ALGORITHM: str = Field("HS256", env="ALGORITHM")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(60*24*7, env="ACCESS_TOKEN_EXPIRE_MINUTES")
    SQLITE_DB: str = Field("notes.db", env="SQLITE_DB")

    class Config:
        env_file = ".env"

settings = Settings()
