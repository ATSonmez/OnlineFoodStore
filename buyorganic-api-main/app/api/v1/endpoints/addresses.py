from app.api.deps import ParseUserToken, MustBeAuthenticated
from app.crud.address import NewAddressParams, UpdateAddressParams
from fastapi import APIRouter, Depends, HTTPException
from app.db.session import AddressTable, get_db
from app.db.models import Address
from fastapi.responses import JSONResponse
from fastapi.requests import Request
from pydantic import BaseModel
import uuid

router = APIRouter(prefix="/addresses", tags=["Addresses"])

class NewAddressPayload(BaseModel):
    street: str
    city: str
    state: str
    zip_code: str
    country: str
    nickname: str   

@router.get("", dependencies=[Depends(MustBeAuthenticated)])
def get_addresses(request: Request, db = Depends(get_db)) -> list:
    """
    Get all addresses for the authenticated user.
    """
    addresses = AddressTable(db).get_addresses_by_user_id(
        user_id=uuid.UUID(ParseUserToken(request)["user_id"]),
    )
    return [address for address in addresses]

@router.post("", dependencies=[Depends(MustBeAuthenticated)])
def create_address(address: NewAddressPayload, request: Request, db = Depends(get_db)) -> JSONResponse:
    """
    Create a new address for the authenticated user.
    """
    address = AddressTable(db).new_address(
        arg=NewAddressParams(
            user_id=uuid.UUID(ParseUserToken(request)["user_id"]),
            street=address.street,
            city=address.city,
            state=address.state,
            zip_code=address.zip_code,
            country=address.country,
            nickname=address.nickname,
        )
    )
    db.commit()
    return JSONResponse(
        content={"address_id": str(address.id)},
        status_code=201,
    )


@router.post("/{address_id}/default", dependencies=[Depends(MustBeAuthenticated)])
def set_default_address(address_id: str, request: Request, db = Depends(get_db)) -> JSONResponse:
    """
    Set a default address for the authenticated user.
    """
    try:
        user_id = ParseUserToken(request)["user_id"]
        AddressTable(db).set_all_default_addresses_to_false(user_id=uuid.UUID(user_id))
        print(
            "set all default addresses to false",
            user_id,
            address_id,
        )
        AddressTable(db).set_default_address(
            id=uuid.UUID(address_id), 
            user_id=uuid.UUID(user_id),
        )
        db.commit()
        return JSONResponse(
            content={"address_id": str(address_id)},
            status_code=200,
        )
    except Exception as e:
        # Log the error
        print(e)
        raise HTTPException(status_code=500, detail="Internal Server Error")

@router.delete("/{address_id}", dependencies=[Depends(MustBeAuthenticated)])
def delete_address(address_id: str, db = Depends(get_db)) -> JSONResponse:
    """
    Delete an address by its ID.
    """
    try:
        AddressTable(db).delete_address_by_id(
            id=uuid.UUID(address_id),
        )
        db.commit()
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))
    return JSONResponse(content=None, status_code=204)

@router.put("/{address_id}", dependencies=[Depends(MustBeAuthenticated)])
def update_address(address_id: str, address: NewAddressPayload, request: Request, db = Depends(get_db)):
    """
    Update an existing address by its ID.
    """
    try:
        AddressTable(db).update_address(
            arg=UpdateAddressParams(
                id=uuid.UUID(address_id),
                street=address.street,
                city=address.city,
                state=address.state,
                zip_code=address.zip_code,
                country=address.country,
                nickname=address.nickname,
            ),
        )
        db.commit()
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))
    return JSONResponse(content={}, status_code=204)

@router.get("/{address_id}", dependencies=[Depends(MustBeAuthenticated)], response_model=Address)
def get_address(address_id: str, db = Depends(get_db)) -> dict:
    """
    Get a specific address by its ID.
    """
    address = AddressTable(db).get_address_by_id(
        id=uuid.UUID(address_id),
    )
    if not address:
        raise HTTPException(status_code=404, detail="Address not found")
    return address