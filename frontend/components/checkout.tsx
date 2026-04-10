'use client'
import Image from 'next/image'
import { Minus, Plus, Trash2 } from 'lucide-react'

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckoutResponse, GetCheckout, SubmitOrder } from '@/actions/checkout'
import { toast } from 'react-toastify'
import { DecrementCartItem, GetCart, RemoveFromCart } from '@/actions/cart'
import { AddToCart } from '@/actions/cart'
import { useCartStore } from '@/store/cart'
import { useState } from 'react'

type CheckoutProps = {
  data: CheckoutResponse
}

export function Checkout({ data }: CheckoutProps) {
  const [checkout, setCheckout] = useState<CheckoutResponse>(data);
  const submitOrder = () => {
    SubmitOrder().then((res) => {
      toast.success('Order submitted successfully')
      if (typeof res !== 'object') {
        toast.error('Unexpected response format');
        return;
      }
      window.location.href = `/user/orders/${res.order_id}`
    }, (error) => {
      toast.error(error.response.data.detail)
      console.error(error)
    });
  }
  const { setCart } = useCartStore();
  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Checkout:</h1>
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="w-full lg:w-2/3">
            <Card>
              <CardContent className="divide-y">
                {checkout.items.map((item) => (
                  <div key={item.product_id} className="flex items-center space-x-4 py-4">
                    <Image src={item.image_url} alt={item.name} width={80} height={80} className="rounded-md h-20 w-20" />
                    <div className="flex-1">
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-gray-500">${(typeof item.price === 'string' ? parseFloat(item.price) : item.price).toFixed(2)}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          DecrementCartItem(item.product_id).then(() => {
                            GetCheckout().then((res) => {
                              setCheckout(res)
                            })
                          })
                        }}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          AddToCart(item.product_id).then(() => {
                            GetCheckout().then((res) => {
                              setCheckout(res)
                            })
                          }).catch((error) => {
                            console.error(error)
                            toast.error(error.response.data.detail)
                          })
                        }}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => {
                      RemoveFromCart(item.product_id).then(() => {
                        GetCheckout().then((res) => {
                          setCheckout(res)
                        })
                      })
                    }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                ))}
              </CardContent>
            </Card>
          </div>

          <div className="w-full lg:w-1/3">
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="float-right">${checkout.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax</span>
                    <span>${checkout.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Weight</span>
                    <span>{checkout.weight.toFixed(2)} lbs</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>${checkout.delivery_fee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>${checkout.total.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white" onClick={() =>
                  submitOrder()
                }>
                  Checkout ${checkout.total.toFixed(2)}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div >
  );

}