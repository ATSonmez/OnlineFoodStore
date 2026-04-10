import { create } from 'zustand'
import { ManagementProduct } from '../actions/products'
import { Product } from '@/components/app-product-id-page'

interface ProductManagementState {
    products: ManagementProduct[],
    setProducts: (products: ManagementProduct[]) => void
    addProduct: (product: ManagementProduct) => void
    updateProduct: (product: ManagementProduct) => void
    deleteProduct: (id: string) => void
}

interface ProductState {
    products: Product[],
    setProducts: (products: Product[]) => void
    addProduct: (product: Product) => void
    updateProduct: (product: Product) => void
    deleteProduct: (id: string) => void
}

export const useProductStore = create<ProductState>((set) => ({
    products: [],
    setProducts: (products) => {
        set((state) => {
            const existingProductIds = new Set(state.products.map(p => p.id));
            const newProducts = products.filter(p => !existingProductIds.has(p.id));
            return { products: [...state.products, ...newProducts] };
        })
    },
    updateProduct: (product) => set((state) => {
        const newProducts = state.products.map((p) => {
            if (p.id === product.id) {
                return product
            }
            return p
        })
        return { products: newProducts }
    }),
    addProduct: (product) => set((state) => {
        const newProducts = [...state.products, product]
        return { products: newProducts }
    }),
    deleteProduct: (id) => set((state) => {
        const newProducts = state.products.filter((p) => p.id !== id)
        return { products: newProducts }
    })
}));

export const useProductManagementStore = create<ProductManagementState>((set) => ({
    products: [],
    setProducts: (products) => set({ products }),
    updateProduct: (product) => set((state) => {
        const newProducts = state.products.map((p) => {
            if (p.id === product.id) {
                return product
            }
            return p
        })
        return { products: newProducts }
    }),
    addProduct: (product) => set((state) => {
        const newProducts = [...state.products, product]
        return { products: newProducts }
    }),
    deleteProduct: (id) => set((state) => {
        const newProducts = state.products.filter((p) => p.id !== id)
        return { products: newProducts }
    })
}));