from fastapi import APIRouter

from app.api.v1.endpoints.users import router as user_router
from app.api.v1.endpoints.products import router as product_router, management_router
from app.api.v1.endpoints.addresses import router as address_router
from app.api.v1.endpoints.cart import router as cart_router
from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.checkout import router as checkout_router
from app.api.v1.endpoints.orders import router as orders_router

api_router = APIRouter()
api_router.include_router(user_router)
api_router.include_router(product_router)
api_router.include_router(cart_router)
api_router.include_router(auth_router)
api_router.include_router(checkout_router)
api_router.include_router(address_router)
api_router.include_router(management_router)
api_router.include_router(orders_router)
