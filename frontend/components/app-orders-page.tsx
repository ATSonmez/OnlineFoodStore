'use client'

import Link from 'next/link'
import { format } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Box, Truck, CheckCircle, XCircle } from 'lucide-react'
import React from 'react'
import { UserOrder } from '@/actions/order'

type OrderStatus = 'processing' | 'shipped' | 'delivered' | 'cancelled';

// Ensure all status values are valid by checking against the type
const statusIcons = {
  'processing': Box,
  'shipped': Truck,
  'delivered': CheckCircle,
  'cancelled': XCircle,
} as const;

const statusColors = {
  'processing': 'bg-amber-500',
  'shipped': 'bg-blue-500',
  'delivered': 'bg-green-500',
  'cancelled': 'bg-red-500',
} as const;

type OrdersPageProps = {
  orders: UserOrder[]
}

export function OrdersPage({ orders }: OrdersPageProps) {
  return (
    <div className="container px-2 sm:px-6 lg:px-8 overflow-y-hidden">
      <Card className="w-full shadow-none sm:shadow overflow-y-scroll">
        <CardHeader className="px-4 sm:px-6">
          <CardTitle className="text-green-800 text-xl sm:text-2xl">Your Orders</CardTitle>
        </CardHeader>
        <CardContent className="p-0 sm:p-6">
          <div className="overflow-x-auto overflow-y-hidden">
            <Table>
              <TableHeader className="hidden sm:table-header-group bg-green-100">
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  // Ensure status is a valid key
                  const status = order.status as OrderStatus;
                  const StatusIcon = statusIcons[status];

                  return (
                    <TableRow key={order.id} className="flex flex-col sm:table-row border-b hover:bg-green-50">
                      <TableCell className="flex justify-between sm:table-cell py-2 sm:py-4">
                        <span className="font-medium sm:hidden">Order ID:</span>
                        <span className="font-medium">{order.id}</span>
                      </TableCell>
                      <TableCell className="flex justify-between sm:table-cell py-2 sm:py-4">
                        <span className="font-medium sm:hidden">Date:</span>
                        <span>{format(new Date(order.date), 'MMM d, yyyy')}</span>
                      </TableCell>
                      <TableCell className="flex justify-between sm:table-cell py-2 sm:py-4">
                        <span className="font-medium sm:hidden">Items:</span>
                        <span>
                          {order.items.slice(0, 2).join(', ')}
                          {order.items.length > 2 && `, +${order.items.length - 2} more`}
                        </span>
                      </TableCell>
                      <TableCell className="flex justify-between sm:table-cell py-2 sm:py-4">
                        <span className="font-medium sm:hidden">Total:</span>
                        <span>${typeof order.total === 'string' ? order.total : order.total.toFixed(2)}</span>
                      </TableCell>
                      <TableCell className="flex justify-between items-center sm:table-cell py-2 sm:py-4">
                        <span className="font-medium sm:hidden">Status:</span>
                        <Badge className={`${statusColors[status]} flex items-center justify-center`}>
                          {StatusIcon && <StatusIcon className="h-4 w-4 mr-1" />}
                          <span>{status.charAt(0).toUpperCase() + status.slice(1)}</span>
                        </Badge>
                      </TableCell>
                      <TableCell className="flex justify-end sm:table-cell py-2 sm:py-4">
                        <Button asChild variant="ghost" size="sm" className="w-full sm:w-auto text-green-700 hover:text-green-800 hover:bg-green-100">
                          <Link href={`/user/orders/${order.id}`}>
                            View Details
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}