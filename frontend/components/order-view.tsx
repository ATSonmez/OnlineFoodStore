'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { format } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { ClipboardCheck, Package, Truck, CheckCircle } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { CancelOrder, Order } from '@/actions/order'
import { toast } from 'react-toastify'

type OrderViewProps = {
  order: Order
}

export function OrderViewComponent({ order }: OrderViewProps) {
  if (!order.id) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  const orderStatus = [
    { icon: ClipboardCheck, label: 'Order Placed', date: format(new Date(order.inserted_at), 'MMM d, yyyy') },
    { icon: Package, label: 'Processing', date: 'Nov 23, 2024' },
    { icon: Truck, label: 'Shipped', date: 'Nov 24, 2024' },
    { icon: CheckCircle, label: 'Delivered', date: 'Nov 25, 2024' },
  ]

  const totalWeight = order.items.reduce((sum, item) => sum + item.product_weight * item.quantity, 0)

  const handleCancelOrder = () => {
    toast('Order cancelation in progress', { type: 'info' })
    CancelOrder(order.id).then(() => {
      toast('Order successfully canceled', { type: 'success' })
      window.location.reload()
    }).catch((error) => {
      toast('Failed to cancel order', { type: 'error' })
    });
  }

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Order Details</h1>
      <Card className="mb-8">
        <CardHeader className="bg-gray-50">
          <CardTitle className="text-2xl">Order #{order.id.slice(0, 8)}</CardTitle>
          {order.status === "cancelled" && <p className="text-red-500 font-medium">Order Cancelled</p>}
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h2 className="text-lg font-semibold mb-2">Order Information</h2>
              <p><span className="font-medium">Order Date:</span> {format(new Date(order.inserted_at), 'PPpp')}</p>
              <p><span className="font-medium">Last Updated:</span> {format(new Date(order.updated_at), 'PPpp')}</p>
              <p><span className="font-medium">User ID:</span> {order.user_id.slice(0, 8)}...</p>
              <p><span className="font-medium">Total Weight:</span> {totalWeight} lbs</p>
            </div>
            <div>
              <h2 className="text-lg font-semibold mb-2">Order Summary</h2>
              <p><span className="font-medium">Subtotal:</span> ${order.subtotal.toFixed(2)}</p>
              <p><span className="font-medium">Tax:</span> ${order.tax.toFixed(2)}</p>
              <p><span className="font-medium">Shipping:</span> ${order.delivery_fee.toFixed(2)}</p>
              <p className="text-xl font-bold mt-2">
                <span className="font-medium">Total:</span> ${parseFloat(order.total_price).toFixed(2)}
              </p>
              {order.status !== "cancelled" && <Button variant="destructive" className="mt-4" onClick={handleCancelOrder}>Cancel Order</Button>}
            </div>
          </div>
          <Separator className="my-6" />
          <h2 className="text-xl font-semibold mb-4">Order Status</h2>
          <div className="flex justify-between items-center">
            {orderStatus.map((status, index) => (
              <div key={index} className="flex flex-col items-center">
                <status.icon className={`w-8 h-8 ${index === 0 ? 'text-green-500' : 'text-gray-300'}`} />
                <p className="text-sm font-medium mt-2">{status.label}</p>
                <p className="text-xs text-gray-500">{status.date}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="bg-gray-50">
          <CardTitle>Order Items</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Weight</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.items.map((item) => (
                <TableRow key={item.item_id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <Image
                        src={item.product_image}
                        alt={item.product_name}
                        width={50}
                        height={50}
                        className="rounded-md object-cover"
                      />
                      <span className="font-medium">{item.product_name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs truncate" title={item.product_description}>
                    {item.product_description}
                  </TableCell>
                  <TableCell>{item.quantity}</TableCell>
                  <TableCell>${item.price_at_time_of_order.toFixed(2)}</TableCell>
                  <TableCell>{item.product_weight} lbs</TableCell>
                  <TableCell className="text-right">${(item.quantity * item.price_at_time_of_order).toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}