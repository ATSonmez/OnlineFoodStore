from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.requests import Request
from sqlalchemy.exc import SQLAlchemyError

from app.api.v1.router import api_router

app = FastAPI()

origins = [
    "http://localhost",
    "http://localhost:8080",
    "http://localhost:3000",
    "http://api.buyorganic.food",
    "https://api.buyorganic.food",
    "https://buyorganic.food",
    "https://www.buyorganic.food",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError):
    # Log the full error server-side, but never leak DB internals to clients.
    print(f"SQLAlchemyError on {request.method} {request.url.path}: {exc}")
    return JSONResponse(
        status_code=500,
        content={"message": "Internal server error"},
    )


app.include_router(api_router, prefix="/api")


if __name__ == "__main__":
    app.run()
