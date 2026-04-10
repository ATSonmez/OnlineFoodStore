from fastapi import Request, Response, HTTPException, Depends
from app.db.session import UserTable, get_db
import jwt
import time
from typing import Optional, Dict
import os

SECRET_KEY = os.environ["JWT_SECRET_KEY"]
JWT_EXPIRATION_DAYS = int(os.getenv("JWT_EXPIRATION_DAYS", 1))
ALGORITHM = "HS256"

def ParseUserToken(request: Request) -> Optional[Dict]:
    token = request.cookies.get("token")
    if not token:
        return None
    try:
        user = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if user["exp"] < time.time():
            return None
        return user
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def MustBeAuthenticated(request: Request) -> Dict:
    user = ParseUserToken(request)
    if not user:
        print("Not authenticated",user)
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user

def MustBeAnEmployee(request: Request, db = Depends(get_db)) -> None:
    user = MustBeAuthenticated(request)
    try:
        user_record = UserTable(db).find_user_by_id(id=user["user_id"])
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error")
    
    if not user_record:
        raise HTTPException(status_code=401, detail="Not authenticated")
    if user_record.role != "employee" and user_record.role != "admin":
        raise HTTPException(status_code=403, detail="Forbidden: Not an employee")

def MustBeAnAdmin(request: Request, db = Depends(get_db)) -> None:
    user = MustBeAuthenticated(request)
    try:
        user_record = UserTable(db).find_user_by_id(id=user["user_id"])
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error")
    if not user_record:
        raise HTTPException(status_code=401, detail="Not authenticated")
    if user_record.role != "admin":
        raise HTTPException(status_code=403, detail="Forbidden: Not an admin")