import { AxiosError } from "axios";
import { handleUnauthorized, session } from "./session";


export type CartItem = {
    id: string
    user_id: string
    product_id: string
    quantity: number
    name: string
    price: number
    description: string
    weight: number
    image_url: string
}

export type CartResponse = {
    cart: CartItem[]
}

export async function AddToCart(
    product_id: string,
    customSession = session
): Promise<boolean> {
    try {
        const response = await customSession.post(`/cart/${product_id}/add`, { product_id });
        return response.status === 200;
    } catch (error) {
        handleUnauthorized(error as AxiosError);
        return false;
    }
}

export function GetCart(customSession = session): Promise<CartResponse> {
    return customSession.get(`/cart`)
        .then((response) => {
            return response.status === 200 ? response.data : { cart: [] };
        }).catch((error) => {
            return { cart: [] };
        });
}

export function RemoveFromCart(item_id: string, customSession = session): Promise<boolean> {
    return customSession.delete(`/cart/${item_id}/remove`)
        .then((response) => {
            return response.status === 200;
        }).catch((error) => {
            handleUnauthorized(error as AxiosError);
            return false;
        });
}

export function DecrementCartItem(item_id: string, customSession = session): Promise<boolean> {
    return customSession.post(`/cart/${item_id}/decrement`)
        .then((response) => {
            return response.status === 200;
        }).catch((error) => {
            handleUnauthorized(error as AxiosError);
            return false;
        });
}
