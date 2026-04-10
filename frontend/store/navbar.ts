import { create } from 'zustand'

interface NavigationBarStore {
    shouldShowCart: boolean
    toggleShouldShowCart: () => void
}

const useNavigationBarStore = create<NavigationBarStore>((set) => ({
    shouldShowCart: false,
    toggleShouldShowCart: () => set((state) => ({ shouldShowCart: !state.shouldShowCart }))
}))

export { useNavigationBarStore }