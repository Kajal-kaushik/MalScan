from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, EmailStr, field_validator

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    @field_validator("password")
    @classmethod
    def pw_len(cls, v):
        if len(v) < 8: raise ValueError("Min 8 characters")
        return v

class UserOut(BaseModel):
    id: int; name: str; email: str; created_at: datetime
    model_config = {"from_attributes": True}

class TokenOut(BaseModel):
    access_token: str; token_type: str = "bearer"; user: UserOut

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    current_password: Optional[str] = None
    new_password: Optional[str] = None

class ScanOut(BaseModel):
    scan_id: str; filename: str; file_size: int
    file_type: Optional[str]=None; md5: Optional[str]=None; sha256: Optional[str]=None
    entropy: Optional[float]=None; threat_score: float
    indicators: List[str]=[]; summary: Optional[str]=None
    vt_positives: Optional[int]=None; vt_total: Optional[int]=None
    vt_malicious: Optional[int]=None; vt_suspicious: Optional[int]=None
    vt_undetected: Optional[int]=None; vt_harmless: Optional[int]=None
    vt_permalink: Optional[str]=None
    vt_flagged_engines: Optional[List[Any]]=None; vt_known_names: Optional[List[str]]=None
    vt_tags: Optional[List[str]]=None; vt_sandbox_verdicts: Optional[List[Any]]=None
    vt_first_seen: Optional[int]=None; vt_last_seen: Optional[int]=None; vt_times_submitted: Optional[int]=None
    scanned_at: datetime
    model_config = {"from_attributes": True}

class ScanListOut(BaseModel):
    scans: List[ScanOut]; total_count: int; page: int; total_pages: int

class StatsOut(BaseModel):
    total_scans: int; benign_count: int; malware_count: int; avg_score: float; weekly_data: List[dict]

class HashLookupOut(BaseModel):
    found: bool; scan_id: Optional[str]=None; filename: Optional[str]=None
    threat_score: Optional[float]=None; scanned_at: Optional[datetime]=None
