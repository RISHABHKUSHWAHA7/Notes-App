from sqlmodel import SQLModel, create_engine, Session
from .settings import settings

DATABASE_URL = f"sqlite:///{settings.SQLITE_DB}"
engine = create_engine(DATABASE_URL, echo=False, connect_args={"check_same_thread": False})

def init_db():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session
