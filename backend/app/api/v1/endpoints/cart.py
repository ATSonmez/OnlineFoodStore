from fastapi import APIRouter, Depends, Request, Response, HTTPException
from app.api.deps import MustBeAuthenticated, ParseUserToken
from pydantic import BaseModel
from app.db.session import CartTable, ProductTable, get_db
from app.crud.carts import GetCartsByUserIDRow

import uuid

router = APIRouter(
    prefix="/cart",
    tags=["Cart"]
)

CART_STATUS_ADDED = "added"
CART_STATUS_INCREMENTED = "incremented"
CART_STATUS_DELETED = "deleted"
CART_STATUS_UPDATED = "updated"
CART_STATUS_CLEARED = "cleared"
CART_STATUS_FAILED = "failed"
CART_STATUS_DECREMENTED = "decremented"

class CartResponse(BaseModel):
    cart: list[GetCartsByUserIDRow]

class CartItemResponse(BaseModel):
    item_id: str | None
    status: str = None
    message: str = None

@router.get("", response_model=CartResponse, dependencies=[Depends(MustBeAuthenticated)])
def read_cart(request: Request, db = Depends(get_db)):
    user = ParseUserToken(request=request)["user_id"]
    print(user)
    cart_items = CartTable(db).get_carts_by_user_id(user_id=uuid.UUID(user))
    items = [item for item in cart_items if item.quantity > 0]
    print(items)
    return {"cart": items}

@router.delete("/clear", response_model=CartItemResponse, dependencies=[Depends(MustBeAuthenticated)])
def clear_cart(request: Request, db = Depends(get_db)):
    user = ParseUserToken(request=request)["user_id"]
    try:
        if not CartTable(db).get_carts_by_user_id(user_id=uuid.UUID(user)):
            return CartItemResponse(
                item_id=None,
                status=CART_STATUS_FAILED,
                message="Cart is empty",
            )
        with CartTable(db)._conn.begin() as transaction:
            CartTable(db).clear_cart(user_id=uuid.UUID(user))
            transaction.commit()
        return CartItemResponse(
            item_id=None,
            status=CART_STATUS_CLEARED
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to clear cart")


@router.delete("/{item_id}/remove", response_model=CartItemResponse, dependencies=[Depends(MustBeAuthenticated)])
def delete_cart_item(request: Request, item_id: str, db = Depends(get_db)):
    user = ParseUserToken(request=request)["user_id"]
    try:
        if not CartTable(db).is_in_cart(user_id=user, product_id=uuid.UUID(item_id)):
            return CartItemResponse(
                item_id=item_id,
                status=CART_STATUS_FAILED,
                message="Item not found in cart"
            )
        CartTable(db).remove_product_from_cart(
            user_id=user,
            product_id=uuid.UUID(item_id)
        )
        CartTable(db)._conn.commit()
        return CartItemResponse(
            item_id=item_id,
            status=CART_STATUS_DELETED,
            message="Item deleted"
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to delete item")

@router.post("/{item_id}/add", response_model=CartItemResponse, dependencies=[Depends(MustBeAuthenticated)])
def add_to_cart(request: Request, item_id: str, db = Depends(get_db)):
    user = ParseUserToken(request=request)["user_id"]
    response = CartItemResponse(item_id=item_id, status=CART_STATUS_ADDED)
    product = ProductTable(db).find_product_by_id(id=uuid.UUID(item_id))
    if product.quantity == 0:
        raise HTTPException(status_code=404, detail=f"Item {product.name} is out of stock")
    try:
        if CartTable(db).is_in_cart(user_id=user, product_id=uuid.UUID(item_id)):
            product_in_cart = CartTable(db).get_cart_product(user_id=user, product_id=uuid.UUID(item_id))
            if product_in_cart.quantity + 1 > product.quantity:
                raise HTTPException(
                    status_code=404,
                    detail=f"Only {product.quantity} of item {product.name} left in stock"
                )
            CartTable(db).increment_cart_product_quantity(user_id=user, product_id=item_id)
            response.status = CART_STATUS_INCREMENTED
        else:
            CartTable(db).add_product_to_cart(user_id=user, product_id=item_id)
        CartTable(db)._conn.commit()
        return response
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to add item" + str(e))

@router.post("/{item_id}/decrement", response_model=CartItemResponse, dependencies=[Depends(MustBeAuthenticated)])
def decrement_cart_item(request: Request, item_id: str, db = Depends(get_db)):
    user = ParseUserToken(request=request)["user_id"]
    try:
        if not CartTable(db).is_in_cart(user_id=uuid.UUID(user), product_id=uuid.UUID(item_id)):
            return CartItemResponse(
                item_id=item_id,
                status=CART_STATUS_FAILED,
                message="Item not found in cart"
            )
            
        cart_item = CartTable(db).get_cart_product(
            user_id=uuid.UUID(user), 
            product_id=uuid.UUID(item_id)
        )
        
        if cart_item and cart_item.quantity <= 1:
            CartTable(db).remove_product_from_cart(
                user_id=uuid.UUID(user),
                product_id=uuid.UUID(item_id)
            )
            CartTable(db)._conn.commit()
            return CartItemResponse(
                item_id=item_id,
                status=CART_STATUS_DELETED,
                message="Item removed from cart"
            )
            
        CartTable(db).decrement_cart_product_quantity(
            user_id=uuid.UUID(user),
            product_id=uuid.UUID(item_id)
        )
        CartTable(db)._conn.commit()
        return CartItemResponse(item_id=item_id, status=CART_STATUS_DECREMENTED)
    except Exception as e:
        raise HTTPException(status_code=500, detail="Failed to decrement item")

@router.patch("/{item_id}/update", response_model=CartItemResponse, dependencies=[Depends(MustBeAuthenticated)])
def update_cart_item(request: Request, item_id: str, quantity: int, db = Depends(get_db)):
    user = ParseUserToken(request=request)["user_id"]
    try:
        CartTable(db).update_cart_product_quantity(user_id=user, product_id=uuid.UUID(user), quantity=quantity)
        CartTable(db)._conn.commit()
        return CartItemResponse(
            item_id=item_id,
            status=CART_STATUS_UPDATED
        )
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to update item")
