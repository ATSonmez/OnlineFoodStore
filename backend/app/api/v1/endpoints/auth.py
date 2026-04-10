from fastapi import APIRouter, HTTPException, Depends, Response, Request
from app.api.deps import ParseUserToken, MustBeAuthenticated
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from app.db.session import UserTable, get_db
from datetime import datetime, timedelta
from typing import Optional
import random
import os
import jwt
import logging

# Configuration
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your_secret_key")
JWT_EXPIRATION_DAYS = int(os.getenv("JWT_EXPIRATION_DAYS", 1))

LOGIN_STATUS_WRONG_CREDENTIALS = "WRONG_CREDENTIALS"
LOGIN_STATUS_SUCCESS = "SUCCESS"
LOGIN_STATUS_FAILED = "FAILED"

SIGNUP_STATUS_SUCCESS = "SUCCESS"
SIGNUP_STATUS_FAILED = "FAILED"
SIGNUP_USER_EXISTS = "USER_EXISTS"

# Models
class Login(BaseModel):
    email: str
    password: str

class Register(BaseModel):
    username: str
    password: str
    email: str

# Setup router
router = APIRouter()

# Password hasher instance
ph = PasswordHasher(
    time_cost=2,
    memory_cost=102400,
    parallelism=8,
    hash_len=32,
    encoding='utf-8',
)

# Generate JWT token
def generate_jwt_token(user_id: str) -> str:
    return jwt.encode(
        {
            "user_id": user_id,
            "exp": datetime.utcnow() + timedelta(days=JWT_EXPIRATION_DAYS)
        },
        SECRET_KEY,
        algorithm="HS256"
    )

# Decode JWT token
def decode_jwt_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# Generate random salt
def generate_random_salt() -> str:
    return ''.join(random.choices('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890', k=5))

@router.post("/login")
def login(login: Login, request: Request, db = Depends(get_db)):
    user = UserTable(db).find_user_by_email(email=login.email)
    if not user:
        return JSONResponse(
            status_code=404,
            content={
                "status": LOGIN_STATUS_FAILED,
                "message": "User does not exist"
            }
        )
    try:
        salt = user.salt
        if not ph.verify(user.password_hash, login.password + salt):
            raise HTTPException(status_code=403, detail="Invalid username or password")
    except VerifyMismatchError:
        raise HTTPException(status_code=403, detail="Invalid username or password")
    token = generate_jwt_token(str(user.id))
    response = JSONResponse(
        status_code=200,
        content={
            "status": LOGIN_STATUS_SUCCESS,
            "message": "Logged in"
        }
    )
    response.set_cookie(
        key="token", 
        value=token, 
        domain="buyorganic.food" if os.getenv("RENDER", "false") == "true" else "localhost",
        httponly=True,
        max_age=86400,
        path="/",
        secure=False
    )
    return response
    return JSONResponse(content={"logout": "success", "message": "Logged out"})

@router.get("/me", dependencies=[Depends(MustBeAuthenticated)])
def me(request: Request,  db = Depends(get_db)):
    user = ParseUserToken(request)
    print(user)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    user_record = UserTable(db).find_user_by_id(id=user["user_id"])
    if not user_record:
        raise HTTPException(status_code=401, detail="Not authenticated")
    profile = UserTable(db).get_profile_by_user_id(user_id=user["user_id"])
    return {
        "id": str(user_record.id),
        "username": user_record.name,
        "email": user_record.email,
        "profile": profile,
        "onboarded": profile is not None,
        "role": user_record.role,
    }


@router.post("/signup")
def register(register: Register, request: Request, db = Depends(get_db)):
    if UserTable(db).find_user_by_email(email=register.email):
        return JSONResponse(
            status_code=409,
            content={
                "status": SIGNUP_USER_EXISTS,
                "message": "User already exists"
            }
        )
    salt = generate_random_salt()
    hashed_password = ph.hash(register.password + salt)
    try:
        new_user_id = UserTable(db).new_user(
            name=register.username,
            email=register.email,
            password_hash=hashed_password,
            salt=salt
        )
        UserTable(db)._conn.commit()
    except Exception as e:
        logging.error(f"Error creating new user: {e}")
        return JSONResponse(
            status_code=500,
            content={
                "status": SIGNUP_STATUS_FAILED,
                "message": "Failed to create user"
            }
        )
    token = generate_jwt_token(str(new_user_id.id))
    response = JSONResponse(
        status_code=201,
        content={
            "status": SIGNUP_STATUS_SUCCESS,
            "message": "User created"
        }
    )
    response.set_cookie(
        key="token",
        value=token,
        domain="buyorganic.food" if os.getenv("RENDER", "false") == "true" else "localhost",
        httponly=True,
        max_age=86400,
        path="/",
        secure=True,
        samesite="lax"
    )
    return response

@router.post("/logout")
def logout(request: Request):
    response = JSONResponse(content={"logout": "success", "message": "Logged out"})
    response.set_cookie(
        key="token",
        value="",
        domain="buyorganic.food" if os.getenv("RENDER", "false") == "true" else "localhost",
        httponly=True,
        max_age=0,
        path="/",
        secure=True,
        samesite="lax"
    )
    return response