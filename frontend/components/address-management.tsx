'use client'

import { useEffect, useState } from "react"
import { Pencil, Trash2, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"

import { Address, getAddresses, setDefaultAddress } from "@/actions/address"
import { useAddressStore } from "@/store/address"
import { DeleteAddressDialog, EditAddressModal } from "@/components/modals/addresses"

const formSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  street: z.string().min(5, { message: "Street must be at least 5 characters." }),
  city: z.string().min(2, { message: "City must be at least 2 characters." }),
  state: z.string().min(2, { message: "State must be at least 2 characters." }),
  zipCode: z.string().regex(/^\d{5}(-\d{4})?$/, { message: "Invalid ZIP code." }),
})

export function AddressManagementComponent() {
  const { setAddresses, setEditingAddress, setDeleteAddressID, addresses } = useAddressStore()
  useEffect(() => {
    getAddresses().then((res) => {
      setAddresses(res)
    })
  }, [setAddresses])
  
  return (
    <div className="container">
      <div className="flex gap-8">
        <div className="flex-1">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>My Addresses</CardTitle>
              <Button
                onClick={() => setEditingAddress({} as Address)}
                className="bg-[#2B5335] hover:bg-[#234329] text-white"
              >
                Add New Address
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {addresses.map((address) => (
                  <Card key={address.id} className="border border-gray-200">
                    <CardContent className="flex items-center justify-between p-4">
                      <div className="flex-grow">
                        <h3 className="font-semibold">{address.nickname}</h3>
                        <p className="text-gray-600">{address.street}</p>
                        <p className="text-gray-600">{`${address.city}, ${address.state} ${address.zip_code}`}</p>
                        {address.is_default && (
                          <span className="inline-flex items-center px-2 py-1 mt-2 text-xs font-medium text-[#2B5335] bg-green-100 rounded-full">
                            <Home className="w-3 h-3 mr-1" />
                            Default Address
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {!address.is_default && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setDefaultAddress(address.id).then(() => {
                                getAddresses().then((res) => {
                                  setAddresses(res)
                                })  
                              })
                            }}
                            className="text-[#2B5335] border-[#2B5335]"
                          >
                            Set as Default
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            setEditingAddress(address)
                          }}
                          className="text-[#2B5335] border-[#2B5335]"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => {
                            // setAddressToDelete(address)
                            // setIsDeleteDialogOpen(true)
                            setDeleteAddressID(address.id)
                          }}
                          className="text-red-600 border-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      <EditAddressModal />
      <DeleteAddressDialog />
      {/* Edit/Add Address Modal */}


      {/* Delete Confirmation Modal */}
    </div>
  )
}