'use client'
import { ShoppingCart, Plus, Minus, Trash2 } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { useNavigationBarStore } from '@/store/navbar'
import { useCartStore } from '@/store/cart'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { AddToCart, CartItem, DecrementCartItem, GetCart, RemoveFromCart } from '@/actions/cart'
import { toast } from 'react-toastify'

export function CartButton() {
  const { toggleShouldShowCart } = useNavigationBarStore()
  const { getList } = useCartStore()
  const [cartItems, setCartItems] = useState<CartItem[]>([])

  useEffect(() => {
    const items = getList()
    setCartItems(items)
  }, [getList])

  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative"
      aria-label="Shopping cart"
      onClick={toggleShouldShowCart}
    >
      <ShoppingCart className="h-6 w-6" />
      {cartItems.length > 0 && (
        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full">
          {cartItems.length}
        </span>
      )}
    </Button>
  )
}

export function CartPanel() {
  const { setCart } = useCartStore();
  useEffect(() => {
    GetCart().then((cart) => {
      if (!cart) return;
      setCart(cart.cart);
    });
  }, [setCart]);
  const { shouldShowCart, toggleShouldShowCart } = useNavigationBarStore()
  const { cartItems, removeItem } = useCartStore()
  const total = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0)
  return (
    <Sheet open={shouldShowCart} onOpenChange={toggleShouldShowCart}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-xl font-bold">Shopping Cart</SheetTitle>
        </SheetHeader>
        <div className=" py-5 flex h-full flex-col">
          <div className="flex-1 overflow-y-auto">
            {cartItems.map(item => (
              <div key={item.id} className="flex items-center gap-4 py-4">
                <Image
                  src={item.image_url}
                  alt={item.name}
                  width={80}
                  height={80}
                  className="h-20 w-20 rounded-md object-cover"
                />
                <div className="flex flex-1 flex-col">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-sm text-muted-foreground">${item.price}</span>
                  <div className="mt-2 flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => {
                        DecrementCartItem(item.product_id).then(() => {
                          GetCart().then((cart) => {
                            setCart(cart.cart);
                          });
                        })
                      }}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-8 text-center">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => {
                        AddToCart(item.product_id).then(() => {
                          GetCart().then((cart) => {
                            setCart(cart.cart);
                          });
                        }).catch((error) => {
                          console.error(error)
                          toast.error(error.response.data.detail)
                        })
                      }}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 ml-auto"
                      onClick={() => {
                        RemoveFromCart(item.product_id).then(() => {
                          removeItem(item.id)
                        })
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Button className="w-full bg-[#2B593F] hover:bg-[#234732] h-12" onClick={
            () => {
              window.location.href = '/checkout'
            }
          }>
            {`Checkout $${Math.round(total * 100) / 100
              }`}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}