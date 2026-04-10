'use client'

import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Leaf } from 'lucide-react'

export function NotFoundComponent() {
  return (
    <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
      <Leaf className="h-24 w-24 text-green-600 mb-8" />
      <h1 className="text-4xl font-bold text-gray-900 mb-2 text-center">Oops! Page Not Found</h1>
      <p className="text-xl text-gray-600 mb-8 text-center">Looks like this page has gone organic and disappeared!</p>
      <div className="space-y-4 sm:space-y-0 sm:space-x-4 flex flex-col sm:flex-row">
        <Button asChild>
          <Link href="/">
            Return to Home
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/products">
            Browse Products
          </Link>
        </Button>
      </div>
      <div className="mt-12 text-center">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Why not try one of these popular categories?</h2>
        <div className="flex flex-wrap justify-center gap-4">
          {['Fresh Produce', 'Dairy & Eggs', 'Bakery', 'Pantry Staples'].map((category) => (
            <Link 
              key={category} 
              href={`/category/${category.toLowerCase().replace(/\s+/g, '-')}`}
              className="text-green-600 hover:text-green-800 hover:underline"
            >
              {category}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}