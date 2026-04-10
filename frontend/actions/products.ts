import { Product } from "@/components/app-product-id-page";
import { handleUnauthorized, session } from "./session";


export type CreateProductRequest = {
    id?: string;
    name: string;
    price: number;
    min: number;
    max: number;
    quantity: number;
    weight: number;
    description: string;
    images: File[];
    model3d?: File;
}


export type ManagementProduct = {
    name: string;
    price: number;
    quantity: number;
    description: string;
    inserted_at: string;
    updated_at: string;
    weight: number;
    id: string;
    min: number;
    max: number;
    image_urls: string[];
}

// this endopoint is used to get products for purposes of their management
export function GetManagementProducts(customSession = session): Promise<ManagementProduct[]> {
    return customSession.get('/management/products').then((response) => {
        return response.status === 200 ? response.data : [];
    }).catch((error) => {
        handleUnauthorized(error);
        return [];
    });
}

// this endpoint is used to get products for purposes of their display and further purchase
export function GetProducts(
    limit = 100,
    offset = 0,
    customSession = session
): Promise<Product[] | boolean> { // this is the return type of the function
    return customSession.get(
        `/products?limit=${limit}&offset=${offset}` // this is the endpoint
    ).then((response) => {
        let products = response.status === 200 ? response.data as Product[] : [];
        products.forEach((product) => {
            if (product.image_urls) {
                product.image_url = product.image_urls[0];
            }
        });
        return products;
    }).catch((error) => {
        handleUnauthorized(error);
        return false;
    });
}

// this endpoint is used to create a new product
export function GetProduct(id: string, customSession = session) {
    return customSession.get(`/products/${id}`).then((response) => {
        let product = response.status === 200 ? response.data as Product : {} as Product;
        if (product.image_urls) {
            product.image_url = product.image_urls[0];
        }
        return product;
    }).catch((error) => {
        handleUnauthorized(error);
    });
}

// this endpoint is used to update a product
export function UpdateProduct(product: CreateProductRequest, customSession = session) {
    if (product.id === undefined) {
        throw new Error('Product ID is required');
    }
    return customSession.patch(`/management/products/${product.id}`, product).then((response) => {
        return response.status === 200 ? response.data : {};
    }).catch((error) => {
        handleUnauthorized(error);
    });
}

export type CreateProductResponse = {
    product_id: string;
    status: string;
    message: string;
    product: ManagementProduct;
};

export function DeleteProduct(id: string, customSession = session): Promise<boolean> {
    return customSession.delete(`/management/products/${id}`).then((response) => {
        return response.status === 200;
    }).catch((error) => {
        handleUnauthorized(error);
        return false;
    });
}

// this endpoint is used to create a new product
export function CreateProduct(product: CreateProductRequest, customSession = session): Promise<CreateProductResponse> {
    const formData = new FormData();
    formData.append('name', product.name);
    formData.append('price', product.price.toString());
    formData.append('min', product.min.toString());
    formData.append('max', product.max.toString());
    formData.append('quantity', product.quantity.toString());
    formData.append('weight', product.weight.toString());
    formData.append('description', product.description);
    if (product.model3d) {
        formData.append('model3d', product.model3d);
    }
    console.log(product.images);
    for (let i = 0; i < product.images.length; i++) {
        formData.append('images', product.images[i]);
    }
    return customSession.post('/management/products', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    }).then((response) => {
        return response.status === 201 ? response.data : {};
    }).catch((error) => {
        handleUnauthorized(error);
    });
}