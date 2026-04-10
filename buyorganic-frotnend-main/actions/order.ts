import { handleUnauthorized, session } from "./session"

export interface OrderItem {
    item_id: string
    product_id: string
    quantity: number
    price_at_time_of_order: number
    product_name: string
    product_price: number
    product_description: string
    product_weight: number
    product_image: string
}

export interface Order {
    id: string
    total_price: string
    tax: number
    subtotal: number
    inserted_at: string
    updated_at: string
    user_id: string
    items: OrderItem[]
    delivery_fee: number
    status: string
}

// [{"id":"d9c08466-dd40-4d3e-9a17-3a3bb9e09f86","date":"2024-11-22T03:04:35","total":"47.8","status":"cancelled","items":["Test Product"]},{"id":"cce8ccfb-41be-4734-8879-dbc3aac4b274","date":"2024-11-22T02:46:00","total":"64.2","status":"cancelled","items":["Test Product"]},{"id":"94af6d79-6dc0-444b-acdf-f450d9b62314","date":"2024-11-22T02:42:53","total":"25.68","status":"cancelled","items":["apple pie 2","Test Product"]},{"id":"6ecfbf06-8bc3-4a17-8034-316ea8ac5f23","date":"2024-11-22T02:40:17","total":"25.68","status":"cancelled","items":["Test Product","apple pie 2"]},{"id":"0193a0de-4c22-4f3a-8fac-a27d44ba2799","date":"2024-11-22T02:39:31","total":"4.28","status":"cancelled","items":["Test Product"]},{"id":"cbeceb1b-cfd9-47c0-a57d-cf6197762e49","date":"2024-11-22T02:37:11","total":"4.28","status":"cancelled","items":["Test Product"]},{"id":"5251a5c1-84fd-432d-ba49-b69f0b351ba5","date":"2024-11-22T02:33:51","total":"25.68","status":"cancelled","items":["Test Product","apple pie 2"]},{"id":"62043903-646a-4c5f-85e1-f0e9ddf032e2","date":"2024-11-22T00:26:07","total":"47.08","status":"cancelled","items":["apple pie 2","Test Product"]}]

export type UserOrder = {
    id: string;
    date: string;
    items: string[];
    total: number;
    status: 'processing' | 'shipped' | 'delivered' | 'cancelled';
}

export function GetOrders(customSession = session): Promise<UserOrder[]> {
    return customSession.get('/orders').then((response) => {
        return response.status === 200 ? response.data : [];
    }).catch((error) => {
        handleUnauthorized(error);
        return [];
    });
}

export function GetOrder(id: string, customSession = session): Promise<Order> {
    return customSession.get(`/orders/${id}`).then((response) => {
        return response.status === 200 ? response.data : {} as Order;
    }).catch((error) => {
        handleUnauthorized(error);
        return {} as Order;
    });
}

export function CancelOrder(id: string, customSession = session): Promise<boolean> {
    return customSession.delete(`/orders/${id}/cancel`).then((response) => {
        return response.status === 200;
    }).catch((error) => {
        handleUnauthorized(error);
        return false;
    });
}