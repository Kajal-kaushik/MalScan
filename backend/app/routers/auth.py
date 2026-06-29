from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import hash_pw, verify_pw, make_token
from app.models.user import User
from app.schemas.schemas import UserCreate, TokenOut, UserOut

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register", response_model=TokenOut, status_code=201)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(409, "Email already registered.")
    u = User(name=payload.name.strip(), email=payload.email, hashed_password=hash_pw(payload.password))
    db.add(u); db.commit(); db.refresh(u)
    return TokenOut(access_token=make_token({"sub": str(u.id)}), user=UserOut.model_validate(u))

@router.post("/login", response_model=TokenOut)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    u = db.query(User).filter(User.email == form.username).first()
    if not u or not verify_pw(form.password, u.hashed_password):
        raise HTTPException(401, "Incorrect email or password.", headers={"WWW-Authenticate": "Bearer"})
    if not u.is_active:
        raise HTTPException(403, "Account deactivated.")
    return TokenOut(access_token=make_token({"sub": str(u.id)}), user=UserOut.model_validate(u))
