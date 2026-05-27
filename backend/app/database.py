import logging

from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker, declarative_base

from app.config import settings

logger = logging.getLogger("kanban.database")

engine = create_engine(settings.database_url, echo=False)


@event.listens_for(engine, "connect")
def on_db_connect(dbapi_connection, connection_record):
    logger.info("Database connection established successfully")


SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
