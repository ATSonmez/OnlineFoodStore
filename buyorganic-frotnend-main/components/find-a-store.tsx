'use client'

import { useState } from 'react'
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { MapPin, Phone, Clock } from 'lucide-react'

type Store = {
  id: number
  name: string
  address: string
  phone: string
  hours: string
  distance: number
}

export function FindAStoreComponent() {
  const [searchQuery, setSearchQuery] = useState('')
  const [stores, setStores] = useState<Store[]>([
    { id: 1, name: "Downtown Organic", address: "123 Main St, Cityville", phone: "(555) 123-4567", hours: "9AM - 9PM", distance: 0.5 },
    { id: 2, name: "Suburban Greens", address: "456 Oak Rd, Townsburg", phone: "(555) 987-6543", hours: "8AM - 10PM", distance: 2.3 },
    { id: 3, name: "Eco Mart", address: "789 Pine Ave, Villageton", phone: "(555) 246-8135", hours: "7AM - 11PM", distance: 3.7 },
  ])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // In a real application, you would fetch stores based on the searchQuery
    console.log("Searching for:", searchQuery)
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-3xl font-bold mb-8">Find a Store</h1>
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-2">
          <Input 
            type="text" 
            placeholder="Enter ZIP code or city and state"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-grow"
          />
          <Button type="submit" className="bg-green-600 text-white">Search</Button>
        </div>
      </form>

      <div className="space-y-6">
        {stores.map((store) => (
          <div key={store.id} className="bg-white shadow-md rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-2">{store.name}</h2>
            <p className="text-sm text-gray-500 mb-4">{store.distance.toFixed(1)} miles away</p>
            <div className="space-y-2">
              <div className="flex items-start">
                <MapPin className="h-5 w-5 mr-2 text-green-600 mt-0.5" />
                <span>{store.address}</span>
              </div>
              <div className="flex items-center">
                <Phone className="h-5 w-5 mr-2 text-green-600" />
                <span>{store.phone}</span>
              </div>
              <div className="flex items-center">
                <Clock className="h-5 w-5 mr-2 text-green-600" />
                <span>{store.hours}</span>
              </div>
            </div>
            <div className="mt-4">
              <Button variant="outline" className="mr-2">Get Directions</Button>
              <Button className="bg-green-600 text-white">Shop This Store</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}