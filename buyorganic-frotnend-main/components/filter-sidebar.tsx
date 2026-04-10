'use client'

import { useState } from 'react'
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from '@/lib/utils'


export function FilterSidebarComponent({className}: React.HTMLAttributes<HTMLDivElement>) {
  const [priceRange, setPriceRange] = useState([0, 100])

  return (
    <div className={cn("w-64 bg-white p-4 border-r",className)}>
      <h2 className="text-lg font-semibold mb-4">Filters</h2>

      <div className="space-y-6">
        {/* Delivery Options */}
        <div>
          <h3 className="font-medium mb-2">Get it fast</h3>
          <div className="space-y-2">
            <div className="flex items-center">
              <Checkbox id="pickup" />
              <Label htmlFor="pickup" className="ml-2">Store Pickup</Label>
            </div>
            <div className="flex items-center">
              <Checkbox id="sameday" />
              <Label htmlFor="sameday" className="ml-2">Same Day Delivery</Label>
            </div>
          </div>
        </div>

        {/* Availability */}
        <div>
          <h3 className="font-medium mb-2">Availability</h3>
          <div className="flex items-center">
            <Checkbox id="instock" />
            <Label htmlFor="instock" className="ml-2">In Stock</Label>
          </div>
        </div>

        {/* Category */}
        <div>
          <h3 className="font-medium mb-2">Category</h3>
          <div className="space-y-2">
            {['Fruits & Vegetables', 'Dairy & Eggs', 'Bakery', 'Meat & Seafood', 'Pantry'].map((category) => (
              <div key={category} className="flex items-center">
                <Checkbox id={category.toLowerCase().replace(/\s+/g, '-')} />
                <Label htmlFor={category.toLowerCase().replace(/\s+/g, '-')} className="ml-2">{category}</Label>
              </div>
            ))}
          </div>
        </div>

        {/* Brand */}
        <div>
          <h3 className="font-medium mb-2">Brand</h3>
          <Input type="text" placeholder="Search Brand" className="mb-2" />
          <div className="space-y-2">
            {['Organic Valley', 'Whole Foods', 'Nature\'s Path', 'Amy\'s Kitchen', 'Bob\'s Red Mill'].map((brand) => (
              <div key={brand} className="flex items-center">
                <Checkbox id={brand.toLowerCase().replace(/\s+/g, '-')} />
                <Label htmlFor={brand.toLowerCase().replace(/\s+/g, '-')} className="ml-2">{brand}</Label>
              </div>
            ))}
          </div>
        </div>

        {/* Dietary Preferences */}
        <div>
          <h3 className="font-medium mb-2">Dietary Preferences</h3>
          <div className="space-y-2">
            {['Organic', 'Gluten-Free', 'Vegan', 'Vegetarian', 'Non-GMO'].map((pref) => (
              <div key={pref} className="flex items-center">
                <Checkbox id={pref.toLowerCase().replace(/\s+/g, '-')} />
                <Label htmlFor={pref.toLowerCase().replace(/\s+/g, '-')} className="ml-2">{pref}</Label>
              </div>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div>
          <h3 className="font-medium mb-2">Price Range</h3>
          <div className="flex justify-between mb-2">
            <Input type="number" placeholder="Min" className="w-20" value={priceRange[0]} onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])} />
            <Input type="number" placeholder="Max" className="w-20" value={priceRange[1]} onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])} />
          </div>
          <Slider
            min={0}
            max={100}
            step={1}
            value={priceRange}
            onValueChange={setPriceRange}
          />
        </div>

        {/* Customer Rating */}
        <div>
          <h3 className="font-medium mb-2">Customer Rating</h3>
          <div className="space-y-2">
            {[4, 3, 2, 1].map((rating) => (
              <div key={rating} className="flex items-center">
                <Checkbox id={`rating-${rating}`} />
                <Label htmlFor={`rating-${rating}`} className="ml-2">{rating}+ Stars</Label>
              </div>
            ))}
          </div>
        </div>

        {/* Discount */}
        <div>
          <h3 className="font-medium mb-2">Discount</h3>
          <div className="space-y-2">
            {['10% Off or More', '20% Off or More', '30% Off or More'].map((discount) => (
              <div key={discount} className="flex items-center">
                <Checkbox id={discount.toLowerCase().replace(/\s+/g, '-')} />
                <Label htmlFor={discount.toLowerCase().replace(/\s+/g, '-')} className="ml-2">{discount}</Label>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}