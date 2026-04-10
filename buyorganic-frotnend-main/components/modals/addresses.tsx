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
import * as z from "zod"
import { Address, getAddresses } from "@/actions/address"
import { useAddressStore } from "@/store/address"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { createAddress } from "@/actions/address"
import { updateAddress as updateAddressBackend, deleteAddress as deleteAddressBackend } from "@/actions/address"


export function EditAddressModal() {
    const formSchema = z.object({
        nickname: z.string().min(2, { message: "Name must be at least 2 characters." }),
        street: z.string().min(5, { message: "Street must be at least 5 characters." }),
        city: z.string().min(2, { message: "City must be at least 2 characters." }),
        state: z.string().min(2, { message: "State must be at least 2 characters." }),
        zipCode: z.string().regex(/^\d{5}(-\d{4})?$/, { message: "Invalid ZIP code." }),
    })
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
    })
    const [address, setAddress] = useState<Address | null>(null)
    const { setEditingAddress, editingAddress, addAddress, updateAddress } = useAddressStore()
    useEffect(() => {
        if (editingAddress) {
            setAddress(editingAddress)
            form.reset({
                nickname: editingAddress.nickname,
                street: editingAddress.street,
                city: editingAddress.city,
                state: editingAddress.state,
                zipCode: editingAddress.zip_code,
            })
        } else {
            setAddress(null)
            form.reset()
        }
    }, [editingAddress, form])
    const onEditSubmit = (data: z.infer<typeof formSchema>) => {
        if (editingAddress?.id) {
            updateAddressBackend({
                ...data,
                id: editingAddress.id,
                user_id: editingAddress.user_id,
                zip_code: data.zipCode,
                country: editingAddress.country,
                nickname: editingAddress.nickname,
                is_default: editingAddress.is_default
            }).then((res) => {
                updateAddress({
                    ...data,
                    id: editingAddress.id,
                    user_id: editingAddress.user_id,
                    zip_code: data.zipCode,
                    country: editingAddress.country,
                    nickname: editingAddress.nickname,
                    is_default: editingAddress.is_default
                })
            })
        } else {
            createAddress({
                ...data,
                zip_code: data.zipCode,
                id: "", // or generate a temporary id if needed
                user_id: "", // provide the user_id
                country: "", // provide the country
                is_default: true // or set the default value
            }).then((res) => {
                if (!res.address_id) {
                    return
                }
                addAddress({
                    ...data,
                    id: res.address_id,
                    user_id: "", // provide the user_id
                    zip_code: data.zipCode,
                    country: "", // provide the country
                    nickname: data.nickname,
                    is_default: true // or set the default value
                });
            })
        }
        setEditingAddress(null)
    }
    return (
        <Dialog open={editingAddress !== null} onOpenChange={(open) => !open && setEditingAddress(null)}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{editingAddress?.id ? "Edit Address" : "Add New Address"}</DialogTitle>
                    <DialogDescription>
                        {editingAddress?.id ? "Update your address details below." : "Enter the details of your new address."}
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onEditSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="nickname"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Address Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Home, Work, etc." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="street"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Street Address</FormLabel>
                                    <FormControl>
                                        <Input placeholder="123 Main St" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="city"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>City</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Anytown" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="state"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>State</FormLabel>
                                    <FormControl>
                                        <Input placeholder="CA" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="zipCode"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>ZIP Code</FormLabel>
                                    <FormControl>
                                        <Input placeholder="12345" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="submit" className="bg-[#2B5335] hover:bg-[#234329] text-white">
                                {editingAddress?.id ? "Update" : "Add"} Address
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}

export function DeleteAddressDialog() {
    const { deleteAddressID, setDeleteAddressID, deleteAddress } = useAddressStore()
    return (
        <Dialog open={deleteAddressID !== ""} onOpenChange={(open) => !open && setDeleteAddressID("")}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete Address</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to delete this address? This action cannot be undone.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setDeleteAddressID("")}>
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={() => {
                            deleteAddressBackend(deleteAddressID).then(() => {
                                deleteAddress(deleteAddressID)
                                setDeleteAddressID("")
                            });
                        }}
                    >
                        Delete
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}