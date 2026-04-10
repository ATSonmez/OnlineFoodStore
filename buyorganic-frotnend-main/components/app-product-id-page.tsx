'use client'
import Image from 'next/image'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Star, ShoppingCart, Heart } from 'lucide-react'
import { AddToCart, GetCart } from '@/actions/cart'
import { useCartStore } from '@/store/cart'
import { useNavigationBarStore } from '@/store/navbar'
import { toast } from 'react-toastify'

export type Product = {
  id: string
  product_id: string
  name: string
  price: number
  description: string
  image_urls: string[]
  image_url: string
  category: string
  rating: number
  reviews: number
  stock: number
  weight: number
  quantity: number
  model3d?: string
}

export function ProductPageComponent(product: Product) {
  const { setCart } = useCartStore()
  const { toggleShouldShowCart } = useNavigationBarStore()

  return (
    <div className="container mx-auto px-6 py-10 max-w-7xl">
      <Card className="border-none shadow-xl rounded-lg overflow-hidden">
        <CardContent className="p-10">
          <div className="grid md:grid-cols-2 gap-10">
            <div className="w-full aspect-square relative rounded-lg overflow-hidden shadow-lg">
              <a href={product.model3d || '#'} rel="ar" className="block h-full z-50">
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  className="object-cover hover:scale-110 transition-transform duration-300 ease-in-out"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
              </a>
            </div>

            <div className="flex flex-col space-y-8">
              <CardHeader className="p-0">
                <CardTitle className="text-4xl font-extrabold tracking-tight text-gray-900">{product.name}</CardTitle>
                <CardDescription className="text-lg mt-2 text-gray-500">{product.category}</CardDescription>
              </CardHeader>

              <div className="space-y-8">
                <div className="flex items-center gap-4">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-6 w-6 ${i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-300'}`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-500">({product.reviews} reviews)</span>
                </div>

                <div className="flex items-baseline gap-6">
                  <p className="text-4xl font-bold text-green-700">
                    ${parseFloat(product.price.toString()).toFixed(2)}
                  </p>
                  <p className="text-sm text-gray-500">
                    Weight: {product.weight} lbs
                  </p>
                </div>

                <div className="flex gap-6">
                  <Button
                    className="flex-1 bg-green-700 hover:bg-green-800 transition-colors py-4 text-lg text-white rounded-lg"
                    onClick={() => {
                      console.log(product)
                      AddToCart(product.id).then(() => {
                        GetCart().then((cart) => {
                          setCart(cart.cart);
                          toggleShouldShowCart();
                        });
                      }).catch((error) => {
                        console.error(error)
                        toast.error(error.response.data.detail)
                      })
                    }}
                    disabled={product.quantity <= 0}
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    Add to Cart
                  </Button>
                  <Button variant="outline" className="px-6 hover:bg-pink-100 border-pink-500 text-pink-500 rounded-lg">
                    <Heart className="h-5 w-5" />
                  </Button>
                </div>

                <p className={`text-sm font-medium ${product.quantity > 0 ? 'text-green-700' : 'text-red-600'}`}>
                  {product.quantity > 0 ? `${product.quantity} in stock` : 'Out of stock'}
                </p>

              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="p-10">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="w-full justify-start border-b border-gray-200">
              <TabsTrigger value="description" className="text-lg font-semibold text-gray-700">Description</TabsTrigger>
              <TabsTrigger value="details" className="text-lg font-semibold text-gray-700">Details</TabsTrigger>
            </TabsList>
            <TabsContent value="description" className="mt-6">
              <p className="text-gray-700 leading-relaxed">{product.description}</p>
            </TabsContent>
            <TabsContent value="details" className="mt-6">
              <ul className="list-disc pl-5 space-y-2 text-gray-700">
                <li>Organic certified</li>
                <li>Non-GMO</li>
                <li>Locally sourced when possible</li>
                <li>Rich in vitamins and minerals</li>
              </ul>
            </TabsContent>
          </Tabs>
        </CardFooter>
      </Card>
    </div>
  )
}