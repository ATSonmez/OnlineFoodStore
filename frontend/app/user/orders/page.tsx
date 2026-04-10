import { GetOrders } from "@/actions/order";
import { OrdersPage } from "@/components/app-orders-page";
import { getServerSideSession } from "@/actions/session";
import { cookies } from "next/headers";

export default async function OrderPage() {
    const cookieHeader = cookies();
    const session = await getServerSideSession(cookieHeader);
    const orders = await GetOrders(session);
    return <OrdersPage orders={orders} />
}