import { Checkout } from "@/components/checkout";
import { CheckoutResponse, GetCheckout } from "@/actions/checkout";
import { useEffect, useState } from "react";
import { cookies } from "next/headers";
import { getServerSideSession } from "@/actions/session";
import { redirect } from "next/navigation";

export default async function CheckoutPage() {
    let checkout: CheckoutResponse | null = null;
    try {
        checkout = await GetCheckout(
            await getServerSideSession(cookies())
        );
    } catch (error) {
        console.log(error)
        redirect('/')
    }

    return (
        !!checkout && <Checkout data={checkout} />
    );
}