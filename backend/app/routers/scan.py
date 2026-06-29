import uuid, math
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query
from fastapi.responses import Response
from sqlalchemy import func, or_
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.models.scan import ScanRecord
from app.models.user import User
from app.schemas.schemas import ScanOut, ScanListOut, StatsOut, HashLookupOut
from app.utils.analyzer import analyze_file
from app.utils.virustotal import lookup_hash
from app.utils.pdf_report import generate_pdf_report

router = APIRouter(prefix="/scan", tags=["Scan"])

@router.post("/upload", response_model=ScanOut, status_code=201)
async def upload_scan(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    u: User = Depends(get_current_user),
):
    data = await file.read()
    if not data:
        raise HTTPException(400, "File is empty.")
    if len(data) > settings.MAX_BYTES:
        raise HTTPException(413, f"File exceeds {settings.MAX_FILE_SIZE_MB} MB limit.")

    analysis = analyze_file(data, file.filename or "unknown")

    vt = None
    try:
        vt = await lookup_hash(analysis["sha256"])
        if vt is None:
            vt = await lookup_hash(analysis["md5"])
    except Exception:
        pass

    rec = ScanRecord(
        scan_id=str(uuid.uuid4()), user_id=u.id,
        filename=file.filename or "unknown", file_size=len(data),
        file_type=analysis["file_type"], md5=analysis["md5"],
        sha256=analysis["sha256"], entropy=analysis["entropy"],
        threat_score=analysis["threat_score"], indicators=analysis["indicators"],
        summary=analysis["summary"],
        vt_positives        = vt["positives"]        if vt else None,
        vt_total            = vt["total"]            if vt else None,
        vt_malicious        = vt["malicious"]        if vt else None,
        vt_suspicious       = vt["suspicious"]       if vt else None,
        vt_undetected       = vt["undetected"]       if vt else None,
        vt_harmless         = vt["harmless"]         if vt else None,
        vt_permalink        = vt["permalink"]        if vt else None,
        vt_flagged_engines  = vt["flagged_engines"]  if vt else None,
        vt_known_names      = vt["known_names"]      if vt else None,
        vt_tags             = vt["tags"]             if vt else None,
        vt_sandbox_verdicts = vt["sandbox_verdicts"] if vt else None,
        vt_first_seen       = vt["first_seen"]       if vt else None,
        vt_last_seen        = vt["last_seen"]        if vt else None,
        vt_times_submitted  = vt["times_submitted"]  if vt else None,
    )
    db.add(rec); db.commit(); db.refresh(rec)
    return rec

@router.get("/stats", response_model=StatsOut)
def get_stats(db: Session = Depends(get_db), u: User = Depends(get_current_user)):
    q = db.query(ScanRecord).filter(ScanRecord.user_id == u.id)
    total   = q.count()
    benign  = q.filter(ScanRecord.threat_score < 40).count()
    malware = q.filter(ScanRecord.threat_score >= 75).count()
    avg     = db.query(func.avg(ScanRecord.threat_score)).filter(ScanRecord.user_id == u.id).scalar()
    now = datetime.now(timezone.utc)
    weekly = []
    for i in range(6, -1, -1):
        d0 = (now - timedelta(days=i)).replace(hour=0, minute=0, second=0, microsecond=0)
        d1 = d0 + timedelta(days=1)
        cnt = q.filter(ScanRecord.scanned_at >= d0, ScanRecord.scanned_at < d1).count()
        weekly.append({"day": d0.strftime("%a"), "scans": cnt})
    return StatsOut(total_scans=total, benign_count=benign, malware_count=malware,
                    avg_score=round(float(avg or 0), 1), weekly_data=weekly)

@router.get("/history", response_model=ScanListOut)
def get_history(
    page:   int = Query(1, ge=1),
    limit:  int = Query(20, le=100),
    filter: str = Query("all"),
    search: str = Query(""),
    db: Session = Depends(get_db),
    u: User = Depends(get_current_user),
):
    q = db.query(ScanRecord).filter(ScanRecord.user_id == u.id)
    if search.strip():
        t = f"%{search.strip()}%"
        q = q.filter(or_(ScanRecord.filename.ilike(t), ScanRecord.md5.ilike(t), ScanRecord.sha256.ilike(t)))
    if filter == "benign":   q = q.filter(ScanRecord.threat_score < 40)
    elif filter == "medium": q = q.filter(ScanRecord.threat_score >= 40, ScanRecord.threat_score < 75)
    elif filter == "critical":q = q.filter(ScanRecord.threat_score >= 75)
    total = q.count()
    scans = q.order_by(ScanRecord.scanned_at.desc()).offset((page-1)*limit).limit(limit).all()
    return ScanListOut(scans=scans, total_count=total, page=page, total_pages=max(1, math.ceil(total/limit)))

@router.get("/lookup/{file_hash}", response_model=HashLookupOut)
def hash_lookup(file_hash: str, db: Session = Depends(get_db), u: User = Depends(get_current_user)):
    rec = db.query(ScanRecord).filter(
        ScanRecord.user_id == u.id,
        or_(ScanRecord.md5 == file_hash, ScanRecord.sha256 == file_hash)
    ).order_by(ScanRecord.scanned_at.desc()).first()
    if not rec: raise HTTPException(404, "Hash not found in your scan history.")
    return HashLookupOut(found=True, scan_id=rec.scan_id, filename=rec.filename,
                         threat_score=rec.threat_score, scanned_at=rec.scanned_at)

@router.get("/{scan_id}/report")
def export_report(scan_id: str, db: Session = Depends(get_db), u: User = Depends(get_current_user)):
    rec = db.query(ScanRecord).filter(ScanRecord.scan_id == scan_id, ScanRecord.user_id == u.id).first()
    if not rec: raise HTTPException(404, "Scan not found.")
    scan_dict = {c.name: getattr(rec, c.name) for c in rec.__table__.columns}
    pdf = generate_pdf_report(scan_dict)
    return Response(content=pdf, media_type="application/pdf",
                    headers={"Content-Disposition": f'attachment; filename="malscan-{scan_id[:8]}.pdf"'})

@router.get("/{scan_id}", response_model=ScanOut)
def get_scan(scan_id: str, db: Session = Depends(get_db), u: User = Depends(get_current_user)):
    rec = db.query(ScanRecord).filter(ScanRecord.scan_id == scan_id, ScanRecord.user_id == u.id).first()
    if not rec: raise HTTPException(404, "Scan not found.")
    return rec

@router.delete("/{scan_id}", status_code=204)
def delete_scan(scan_id: str, db: Session = Depends(get_db), u: User = Depends(get_current_user)):
    rec = db.query(ScanRecord).filter(ScanRecord.scan_id == scan_id, ScanRecord.user_id == u.id).first()
    if not rec: raise HTTPException(404, "Scan not found.")
    db.delete(rec); db.commit()
