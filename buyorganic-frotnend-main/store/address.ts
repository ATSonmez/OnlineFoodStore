import { create } from 'zustand'
import { Address, setDefaultAddress } from '../actions/address'

interface AddressStore {
    addresses: Address[]
    address: Address
    editingAddress: Address | null
    deleteAddressID: string
    setDeleteAddressID: (id: string) => void
    setEditingAddress: (address: Address | null) => void
    addAddress: (address: Address) => void
    getAddresses: () => Address[]
    deleteAddress: (id: string) => void
    updateAddress: (address: Address) => void
    setAddresses: (addresses: Address[]) => void
    setDeafultAddress: (id: string) => void
}

export const useAddressStore = create<AddressStore>((set) => ({
    addresses: [],
    address: {} as Address,
    editingAddress: null,
    deleteAddressID: "",
    setDeleteAddressID: (id) => {
        set({ deleteAddressID: id })
    },
    setEditingAddress: (addy: Address | null) => {
        set({ editingAddress: addy })
    },
    setDeafultAddress: (id: string) => {
        set((state) => {
            const newAddresses = state.addresses.map((address) => {
                if (address.id === id) {
                    address.is_default = true
                } else {
                    address.is_default = false
                }
                return address
            })
            newAddresses.sort((a, b) => {
                if (a.is_default && !b.is_default) {
                    return -1
                } else if (!a.is_default && b.is_default) {
                    return 1
                } else {
                    return 0
                }
            })
            return { addresses: newAddresses }
        })
    },
    addAddress: (address) => set((state) => {
        state.addresses.push(address)
        state.setDeafultAddress(address.id)
        return { addresses: state.addresses }
    }),
    getAddresses: (): Address[] => useAddressStore.getState().addresses,
    deleteAddress: (id) => set((state) => {
        const newAddresses = state.addresses.filter((address) => address.id !== id)
        return { addresses: newAddresses }
    }),
    updateAddress: (address) => set((state) => {
        const newAddresses = state.addresses.map((a) => a.id === address.id ? address : a)
        return { addresses: newAddresses }
    }),
    setAddresses: (addresses) => {
        addresses.sort((a, b) => {
            if (a.is_default && !b.is_default) {
                return -1
            } else if (!a.is_default && b.is_default) {
                return 1
            } else {
                return 0
            }
        })
        set({ addresses: addresses })
    }
}))
