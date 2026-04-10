from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
from app.db.session import UserTable, get_db
from app.crud.user import UpsertProfileParams
from app.api.deps import ParseUserToken
from fastapi import APIRouter, HTTPException, Request, Depends
from fastapi.responses import JSONResponse

router = APIRouter()

class User(BaseModel):
    username: str
    email: Optional[str] = None

class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None

@router.get("/user", response_model=User)
def read_user():
    return {"username": "fakeuser", "email": "fakeuser@example.com"}

@router.get("/user/{user_id}", response_model=User)
def read_user(user_id: str):
    return {"username": f"user{user_id}", "email": f"user{user_id}@example.com"}

@router.put("/user/{user_id}", response_model=User)
def update_user(user_id: str, user: UserUpdate):
    return {"username": user.username or f"user{user_id}", "email": user.email or f"user{user_id}@example.com"}

@router.delete("/user/{user_id}", response_model=dict)
def delete_user(user_id: str):
    return {"message": f"User {user_id} deleted"}

class Onboard(BaseModel):
    first_name: str
    last_name: str
    phone_number: str
    notification_number: str = ""
    dob: str

@router.post("/onboard")
def onboard(request: Request, onboard: Onboard, db = Depends(get_db)):
    user = ParseUserToken(request)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    print(onboard.notification_number)
    u = UserTable(db).find_user_by_id(id=user["user_id"])
    notification_phone_number = onboard.notification_number if u.role == "employee" else ""
    print(notification_phone_number)
    UserTable(db).upsert_profile(
        arg=UpsertProfileParams(
            first_name=onboard.first_name,
            last_name=onboard.last_name,
            phone_number=onboard.phone_number,
            dob=onboard.dob,
            user_id=user["user_id"],
            notification_phone_number=notification_phone_number,
        )
    )

    UserTable(db)._conn.commit()
    return JSONResponse(
        status_code=200,
        content={
            "status": "SUCCESS",
            "message": "Onboarded"
        }
    )