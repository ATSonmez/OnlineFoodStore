import { Button } from "@/components/ui/button"
import { AddToCartButton } from "./add-to-cart-button"

type FoodItemCardProps = {
  name: string
  brand: string
  price: number
  image: string
  shippingInfo?: string
  arrivalDate?: string
  stockInfo?: string
  pickupEligibility?: string
  href: string
}

export function FoodItemCard({
  name,
  brand,
  price,
  image,
  shippingInfo,
  arrivalDate,
  stockInfo,
  pickupEligibility,
  href,
}: FoodItemCardProps) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-md flex flex-col flex-grow">
      <a href={href}>
        <div className="relative aspect-square mb-4">
          <img src={image} alt={name} className="object-cover w-full h-full rounded-lg" />
        </div>
      </a>
      <a href={href} className="flex-grow">
        <div className="space-y-2">
          <h3 className="font-bold text-lg">{name}</h3>
          <p className="text-sm text-gray-600">{brand}</p>
          <p className="text-xl font-semibold">${price.toFixed(2)}</p>
          {shippingInfo && <p className="text-sm text-gray-600">{shippingInfo}</p>}
          {arrivalDate && <p className="text-sm text-green-600">{arrivalDate}</p>}
          {stockInfo && <p className="text-sm">{stockInfo}</p>}
          {pickupEligibility && <p className="text-sm text-gray-600">{pickupEligibility}</p>}
        </div>
      </a>
      <AddToCartButton productId={href.split('/').pop()!} />
    </div>
  )
}