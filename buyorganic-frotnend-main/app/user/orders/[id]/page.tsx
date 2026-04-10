import { GetOrder, Order } from "@/actions/order"
import { OrderViewComponent } from "@/components/order-view"
import { useEffect, useState } from "react";
import { getServerSideSession } from "@/actions/session";
import { cookies } from "next/headers";

type OrderPageParams = {
    params: Params
}

type Params = {
    id: string
}


export default async function OrderPage({ params }: OrderPageParams) {
    const { id } = params
    const order = await GetOrder(id, await getServerSideSession(cookies()));
    return !!order && <OrderViewComponent order={order} />
}