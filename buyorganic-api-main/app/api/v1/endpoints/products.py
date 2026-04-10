from fastapi import APIRouter, File, UploadFile, Form, Response, Depends, HTTPException
from typing import Dict, List
from pydantic import BaseModel
import cloudinary
import cloudinary.uploader
from cloudinary.utils import cloudinary_url
from app.db.session import ProductTable, get_db
from app.crud.products import NewProductParams, FindProductByIDRow, GetManagementProductsPaginatedRow, GetProductsPaginatedRow, UpdateProductByIDParams
from app.db.models import Product
from app.api.deps import MustBeAnEmployee
import dotenv
import uuid
import os
import imghdr

dotenv.load_dotenv()
router = APIRouter(prefix="/products", tags=["Products"])
management_router = APIRouter(prefix="/management/products", tags=["Product Management"])



PRODUCT_STATUS_CREATED = "created"
PRODUCT_STATUS_UPDATED = "updated"
PRODUCT_STATUS_DELETED = "deleted"
PRODUCT_STATUS_FAILED = "failed"

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True
)

class ProductManipulationResponse(BaseModel):
    product_id: str
    status: str
    message: str
    product: Product = None

@router.get("", response_model=List[GetProductsPaginatedRow])
def read_products(offset: int = 0, limit: int = 10, db = Depends(get_db)) -> List[GetProductsPaginatedRow]:
    products = ProductTable(db).get_products_paginated(offset=offset, limit=limit)
    if not products:
        raise HTTPException(status_code=404, detail="No products found")
    return products

@router.get("/{product_id}", response_model=FindProductByIDRow)
def read_product(product_id: str, db = Depends(get_db)) -> Product:
    product = ProductTable(db).find_product_by_id(id=uuid.UUID(product_id))
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@management_router.delete("/{product_id}", response_model=ProductManipulationResponse, dependencies=[Depends(MustBeAnEmployee)])
def delete_product(product_id: str, response:Response,db = Depends(get_db)) -> ProductManipulationResponse:
    if not ProductTable(db).find_product_by_id(id=uuid.UUID(product_id)):
        raise HTTPException(status_code=404, detail="Product not found")
    ProductTable(db).delete_product_by_id(id=product_id)
    ProductTable(db)._conn.commit()
    response.status_code = 200
    return ProductManipulationResponse(product_id=product_id, status=PRODUCT_STATUS_DELETED, message="Product deleted")

@management_router.post("", dependencies=[Depends(MustBeAnEmployee)], response_model=ProductManipulationResponse)
def create_product(
    response: Response,
    name: str = Form(...),
    price: float = Form(...),
    min: int = Form(...),
    max: int = Form(...),
    quantity: int = Form(...),
    weight: float = Form(...),
    description: str = Form(...),
    images: List[UploadFile] = File(...),
    model3d: UploadFile = None,
    db = Depends(get_db),
) -> ProductManipulationResponse:
    try:
        if len(images) <= 0:
            raise HTTPException(status_code=400, detail="No images provided")
        product_result = ProductTable(db).new_product(
            arg=NewProductParams(
                name=name,
                price=price,
                quantity=quantity,
                description=description,
                weight=weight,
                min=min,
                max=max,
            )
        )
        ProductTable(db)._conn.commit()
        for image in images:
            upload = cloudinary.uploader.upload(image.file)
            image_url = upload["secure_url"]
            ProductTable(db).add_image_to_product(product_id=product_result.id, image_url=image_url)
        if model3d:
            upload = cloudinary.uploader.upload(
                model3d.file,
                resource_type="raw",
            )
            model3d_url = upload["secure_url"]
            ProductTable(db).add_model3_d_to_product(
                id=product_result.id,
                model3d=model3d_url
            )
        ProductTable(db)._conn.commit()
        response.status_code = 201
        return ProductManipulationResponse(
            product_id=str(product_result.id), 
            status=PRODUCT_STATUS_CREATED, 
            message="Product created",   
            product=product_result,
        )
    except Exception as e:
        print(e)
        response.status_code = 500
        raise HTTPException(status_code=500, detail=str(e))

class UpdateProductRequest(BaseModel):
    name: str
    price: float
    quantity: int
    weight: float
    description: str

@management_router.patch("/{product_id}", response_model=ProductManipulationResponse, dependencies=[Depends(MustBeAnEmployee)])
def update_product(response: Response, request: UpdateProductRequest, product_id: str,db = Depends(get_db)) -> ProductManipulationResponse:
    try:
        print
        ProductTable(db).update_product_by_id(arg=UpdateProductByIDParams(
            id=uuid.UUID(product_id),
            name=request.name,
            price=request.price,
            quantity=request.quantity,
            weight=request.weight,
            description=request.description
        ))
        ProductTable(db)._conn.commit()
        response.status_code = 200
        return ProductManipulationResponse(product_id=product_id, status=PRODUCT_STATUS_UPDATED, message="Product updated")
    except Exception as e:
        response.status_code = 500
        raise HTTPException(status_code=500, detail=str(e))

@management_router.get("", response_model=List[GetManagementProductsPaginatedRow],dependencies=[Depends(MustBeAnEmployee)])
def read_products(offset: int = 0, limit: int = 10,db = Depends(get_db)) -> List[GetManagementProductsPaginatedRow]:
    products = ProductTable(db).get_management_products_paginated(offset=offset, limit=limit)
    if not products:
        raise HTTPException(status_code=404, detail="No products found")
    products = [x for x in products]
    return products

@management_router.get("/{product_id}", response_model=Product, dependencies=[Depends(MustBeAnEmployee)])
def read_product(product_id: str, db = Depends(get_db)) -> Product:
    product = ProductTable(db).find_product_by_id(id=uuid.UUID(product_id))
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

def upload_model3d(model3d):
    # Validate the file type
    if imghdr.what(model3d.file) not in ['jpeg', 'png', 'gif']:
        raise HTTPException(status_code=400, detail="Invalid image file format")

    try:
        upload = cloudinary.uploader.upload(
            model3d.file,
            folder="models3d",
            resource_type="raw"
        )
        return upload
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")