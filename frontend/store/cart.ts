import { create } from 'zustand'
import { CartItem } from '../actions/cart'

interface CartStore {
    items: { [id: string]: CartItem }
    cartItems: CartItem[]
    addItem: (id: string, product: CartItem) => void
    getList: () => CartItem[]
    incrementCartItem: (id: string) => void
    removeItem: (id: string) => void
    setCart: (items: CartItem[]) => void
    clearCart: () => void
}

const useCartStore = create<CartStore>((set) => ({
    items: {},
    cartItems: [],
    addItem: (id, product: CartItem) => set((state) => {
        const newQuantity = (state.items[id]?.quantity ?? 0) + product.quantity
        const updatedItems = {
            ...state.items,
            [id]: {
                ...state.items[id],
                id,
                quantity: newQuantity
            }
        }
        return {
            items: updatedItems,
            cartItems: Object.values(updatedItems)
        }
    }),
    incrementCartItem: (id) => set((state) => {
        const newQuantity = (state.items[id]?.quantity ?? 0) + 1
        const updatedItems = {
            ...state.items,
            [id]: {
                ...state.items[id],
                id,
                quantity: newQuantity
            }
        }
        return {
            items: updatedItems,
            cartItems: Object.values(updatedItems)
        }
    }),
    getList: (): CartItem[] => Object.values(useCartStore.getState().items),
    removeItem: (id) => set((state) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { [id]: _, ...newItems } = state.items
        return {
            items: newItems,
            cartItems: Object.values(newItems)
        }
    }),
    setCart: (items) => {
        const newItems = items.reduce((acc, item) => {
            acc[item.id] = item
            return acc
        }, {} as { [id: string]: CartItem })
        set({ items: newItems, cartItems: items })
    },
    clearCart: () => set({ items: {}, cartItems: [] })
}))

export { useCartStore }
