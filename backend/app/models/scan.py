from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON
from app.core.database import Base

class ScanRecord(Base):
    __tablename__ = "scan_records"
    id                  = Column(Integer, primary_key=True, index=True)
    scan_id             = Column(String(64), unique=True, index=True, nullable=False)
    user_id             = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    filename            = Column(String(512), nullable=False)
    file_size           = Column(Integer, nullable=False)
    file_type           = Column(String(64))
    md5                 = Column(String(32), index=True)
    sha256              = Column(String(64), index=True)
    entropy             = Column(Float)
    threat_score        = Column(Float, default=0.0)
    indicators          = Column(JSON, default=list)
    summary             = Column(String(2048))
    vt_positives        = Column(Integer,     nullable=True)
    vt_total            = Column(Integer,     nullable=True)
    vt_malicious        = Column(Integer,     nullable=True)
    vt_suspicious       = Column(Integer,     nullable=True)
    vt_undetected       = Column(Integer,     nullable=True)
    vt_harmless         = Column(Integer,     nullable=True)
    vt_permalink        = Column(String(512), nullable=True)
    vt_flagged_engines  = Column(JSON,        nullable=True)
    vt_known_names      = Column(JSON,        nullable=True)
    vt_tags             = Column(JSON,        nullable=True)
    vt_sandbox_verdicts = Column(JSON,        nullable=True)
    vt_first_seen       = Column(Integer,     nullable=True)
    vt_last_seen        = Column(Integer,     nullable=True)
    vt_times_submitted  = Column(Integer,     nullable=True)
    scanned_at          = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
