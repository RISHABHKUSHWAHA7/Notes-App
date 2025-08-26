from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from ..schemas import UserCreate, Token, UserRead
from ..models import User
from ..auth import get_password_hash, verify_password, create_access_token, get_current_user
from ..database import get_session

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=UserRead)
def register(payload: UserCreate, session: Session = Depends(get_session)):
    existing = session.exec(select(User).where(User.email == payload.email)).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(email=payload.email, hashed_password=get_password_hash(payload.password))
    session.add(user)
    session.commit()
    session.refresh(user)
    return UserRead(id=user.id, email=user.email)

@router.post("/login", response_model=Token)
def login(payload: UserCreate, session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.email == payload.email)).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")
    token = create_access_token(subject=user.email)
    return Token(access_token=token)

@router.get("/me", response_model=UserRead)
def me(current = Depends(get_current_user)):
    return UserRead(id=current.id, email=current.email)
