'use client'

import { Button } from "@/components/ui/button"
import { AddToCart, GetCart } from "@/actions/cart"
import { useCartStore } from "@/store/cart"
import { useNavigationBarStore } from "@/store/navbar"
import { toast } from "react-toastify"

export function AddToCartButton({ productId }: { productId: string }) {
  const { setCart } = useCartStore()
  const { toggleShouldShowCart } = useNavigationBarStore()

  const addToCart = () => {
    AddToCart(productId).then((res) => {
      GetCart().then((cart) => {
        setCart(cart.cart);
        toggleShouldShowCart();
      });
    }).catch((error) => {
      console.error(error)
      toast.error(error.response.data.detail)
    })
  }

  return (
    <Button
      onClick={addToCart}
      className="w-full bg-green-600 hover:bg-green-700 text-white"
    >
      Add to cart
    </Button>
  )
} 