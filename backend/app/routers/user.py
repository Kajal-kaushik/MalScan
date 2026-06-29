from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user, verify_pw, hash_pw
from app.models.user import User
from app.models.scan import ScanRecord
from app.schemas.schemas import UserOut, ProfileUpdate

router = APIRouter(prefix="/user", tags=["User"])

@router.get("/profile", response_model=UserOut)
def get_profile(u: User = Depends(get_current_user)):
    return u

@router.put("/profile", response_model=UserOut)
def update_profile(payload: ProfileUpdate, db: Session = Depends(get_db), u: User = Depends(get_current_user)):
    if payload.name:
        u.name = payload.name.strip()
    if payload.email and payload.email != u.email:
        if db.query(User).filter(User.email == payload.email, User.id != u.id).first():
            raise HTTPException(409, "Email already in use.")
        u.email = payload.email
    if payload.new_password:
        if not payload.current_password:
            raise HTTPException(400, "Current password required.")
        if not verify_pw(payload.current_password, u.hashed_password):
            raise HTTPException(400, "Current password incorrect.")
        if len(payload.new_password) < 8:
            raise HTTPException(422, "New password must be 8+ characters.")
        u.hashed_password = hash_pw(payload.new_password)
    db.commit(); db.refresh(u)
    return u

@router.delete("/profile", status_code=204)
def delete_account(db: Session = Depends(get_db), u: User = Depends(get_current_user)):
    db.query(ScanRecord).filter(ScanRecord.user_id == u.id).delete()
    u.is_active = False
    db.commit()
