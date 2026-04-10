import { Product } from "@/components/app-product-id-page";
import { handleUnauthorized, session } from "./session";


export type CheckoutResponse = {
    items: Product[];
    subtotal: number;
    tax: number;
    total: number;
    weight: number;
    delivery_fee: number;
}

export type SubmitOrderResponse = {
    order_id: string;
    status: string;
}

export function GetCheckout(customSession = session): Promise<CheckoutResponse> {
    return customSession.get('/checkout/overview').then((response) => {
        return response.status === 200 ? response.data : {};
    }).catch((error) => {
        handleUnauthorized(error);
    });
}

export function SubmitOrder(customSession = session): Promise<SubmitOrderResponse | boolean> {
    return customSession.post('/checkout/create').then((response) => {
        return response.status === 200 ? response.data : false;
    }).catch((error) => {
        handleUnauthorized(error);
        return false;
    });
}