from fastapi import APIRouter, File, UploadFile, Form, Request, Response, Depends, HTTPException
from typing import Dict, List
from pydantic import BaseModel
import cloudinary
import cloudinary.uploader
from cloudinary.utils import cloudinary_url
from app.db.session import OrderTable, ProductTable, get_db
from app.crud.orders import GetOrdersByUserIDRow
from app.crud.orders import GetOrderByIDRow
from app.crud.products import NewProductParams, FindProductByIDRow, GetManagementProductsPaginatedRow, GetProductsPaginatedRow, UpdateProductByIDParams
from app.db.models import Product
from app.api.deps import MustBeAnEmployee, MustBeAuthenticated, ParseUserToken
import dotenv
import uuid
import os

dotenv.load_dotenv()
router = APIRouter(prefix="/orders", tags=["Products"])

ORDER_STATUS_CREATED = "created"
ORDER_STATUS_UPDATED = "updated"
ORDER_STATUS_DELETED = "deleted"
ORDER_STATUS_FAILED = "failed"
ORDER_STATUS_CANCELLED = "cancelled"

class OrderManipulationResponse(BaseModel):
    order_id: str
    status: str
    message: str

@router.get("", response_model=List[GetOrdersByUserIDRow], dependencies=[Depends(MustBeAuthenticated)])
def read_products(request: Request, db = Depends(get_db)) -> List[GetOrdersByUserIDRow]:
    user = ParseUserToken(request=request)["user_id"]
    orders = OrderTable(db).get_orders_by_user_id(user_id=uuid.UUID(user))
    return [x for x in orders]

@router.get("/{order_id}", response_model=GetOrderByIDRow)
def read_products(order_id: str, db = Depends(get_db)) -> GetOrderByIDRow:
    order = OrderTable(db).get_order_by_id(id=uuid.UUID(order_id))
    return order

@router.delete("/{order_id}/cancel", response_model=OrderManipulationResponse, dependencies=[Depends(MustBeAuthenticated)])
def cancel_order(order_id: str, db = Depends(get_db)) -> OrderManipulationResponse:
    order = OrderTable(db).get_order_by_id(id=uuid.UUID(order_id))
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status == ORDER_STATUS_CANCELLED:
        raise HTTPException(status_code=400, detail="Order already cancelled")
    OrderTable(db).cancel_order_by_id(id=uuid.UUID(order_id))
    order_items = OrderTable(db).get_order_items_by_order_id(order_id=uuid.UUID(order_id))
    for item in order_items:
        product = ProductTable(db).find_product_by_id(id=item.product_id)
        ProductTable(db).increment_product_quantity(id=item.product_id, quantity=item.quantity)
    ProductTable(db)._conn.commit()
    return OrderManipulationResponse(
        order_id=order_id, 
        status=ORDER_STATUS_CANCELLED,
        message="Order cancelled",
    )
