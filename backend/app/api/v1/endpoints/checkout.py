from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel
from app.api.deps import MustBeAuthenticated
from app.db.session import CartTable, OrderTable, ProductTable, AddressTable, get_db, UserTable
from app.crud.carts import GetCartsByUserIDRow
from app.db.models import Address
from app.crud.orders import NewOrderParams
from app.api.deps import ParseUserToken
from app.services.twilio import twilio_manager
from typing import List
import uuid

router = APIRouter(prefix = "/checkout", tags = ["Checkout"])

class CheckoutItem(BaseModel):
    item_id: int
    quantity: int

class CheckoutResponse(BaseModel):
    order_id: str
    status: str

class CheckoutItemResponse(BaseModel):
    item_id: int
    status: str = None

class CreateCheckoutRequest(BaseModel):
    checkout_id: int
    items: List[CheckoutItem]

class CheckoutOverviewResponse(BaseModel):
    items: List[GetCartsByUserIDRow]
    subtotal: float
    tax: float
    total: float
    weight: float
    delivery_fee: float

def get_checkout_overview_response(items: List[GetCartsByUserIDRow]) -> CheckoutOverviewResponse:
    items = [item for item in items if item.quantity > 0]
    unique_items = []
    seen_item_ids = set()
    for item in items:
        if item.id not in seen_item_ids:
            unique_items.append(item)
            seen_item_ids.add(item.id)
    subtotal = float(sum(item.price * item.quantity for item in items))
    tax = subtotal * 0.07
    weight = float(sum(item.weight * item.quantity for item in items))
    delivery_fee = 0 if weight < 20 else 5
    total = subtotal + tax + delivery_fee
    return CheckoutOverviewResponse(
        items=unique_items,
        subtotal=round(subtotal, 2),
        tax=round(tax, 2),
        total=round(total, 2),
        weight=round(weight, 2),
        delivery_fee= round(delivery_fee, 2)

    )

def get_user_id_from_request(request: Request) -> str:
    return ParseUserToken(request=request)["user_id"]

@router.post("/create", response_model=CheckoutResponse, dependencies=[Depends(MustBeAuthenticated)])
def create_checkout(request: Request, db = Depends(get_db)):
    try:
        user_id = get_user_id_from_request(request)
        items = [x for x in CartTable(db).get_carts_by_user_id(user_id=uuid.UUID(user_id)) if x.quantity > 0]
        default_address  = AddressTable(db).get_default_address_by_user_id(user_id=uuid.UUID(user_id))
        if not default_address:
            raise HTTPException(status_code=404, detail="You need to set a default address to checkout")
        if not items:
            raise HTTPException(status_code=404, detail="No items in cart")
        for item in items:
            product = ProductTable(db).find_product_by_id(id=item.product_id)
            if product.quantity < item.quantity:
                raise HTTPException(status_code=404, detail=f"Only {product.quantity} of item {product.name} left in stock")
        overview = get_checkout_overview_response(items)
        if len(overview.items) == 0:
            raise HTTPException(status_code=404, detail="No items in cart")
        order = OrderTable(db).new_order(
            arg = NewOrderParams(
                user_id=uuid.UUID(user_id),
                subtotal=overview.subtotal,
                tax=overview.tax,
                total_price=overview.total,
                delivery_fee=overview.delivery_fee,
                address_id=default_address.id,
            )
        )
        for item in overview.items:
            OrderTable(db).insert_into_orders_items(
                order_id=order.id,
                product_id=item.product_id,
                quantity=item.quantity,
                price_at_time_of_order=item.price,
            )
            ProductTable(db).decrement_product_quantity(id=item.product_id, quantity=item.quantity)
        CartTable(db).clear_cart(user_id=uuid.UUID(user_id))
        db.commit()
        return CheckoutResponse(order_id=str(order.id), status="order created")
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {e}")
                    


@router.get("/overview", response_model=CheckoutOverviewResponse, dependencies=[Depends(MustBeAuthenticated)])
def get_checkout_overview(request: Request, db = Depends(get_db)):
    user_id = get_user_id_from_request(request)
    items = CartTable(db).get_carts_by_user_id(user_id=user_id)
    response = get_checkout_overview_response(items)
    if not response.items   :
        raise HTTPException(status_code=404, detail="No items in cart")
    return response

@router.get("/{order_id}", response_model=CheckoutResponse)
def read_checkout(order_id: int, db = Depends(get_db)):
    # Assuming there's a method to get order status by order_id
    order_status = OrderTable(db).get_order_status(order_id=order_id)
    if not order_status:
        raise HTTPException(status_code=404, detail="Order not found")
    return CheckoutResponse(order_id=order_id, status=order_status)

@router.delete("/{order_id}/cancel", response_model=CheckoutResponse)
def cancel_checkout(order_id: int, db = Depends(get_db)):
    # Assuming there's a method to cancel order by order_id
    success = OrderTable(db).cancel_order(order_id=order_id)
    if not success:
        raise HTTPException(status_code=404, detail="Order not found or cannot be cancelled")
    return CheckoutResponse(order_id=order_id, status="order cancelled")