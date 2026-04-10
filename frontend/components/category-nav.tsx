'use client'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

type CategoryItemProps = {
  image: string
  name: string
  href: string
}

function CategoryItem({ image, name, href }: CategoryItemProps) {
  return (
    <Link href={href} className="flex flex-col items-center group">
      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-gray-100 mb-2">
        <Image
          src={image}
          alt={name}
          width={80}
          height={80}
          className="object-cover w-full h-full transition-transform group-hover:scale-110"
        />
      </div>
      <span className="text-xs sm:text-sm text-center text-gray-700 group-hover:text-green-600 line-clamp-2">{name}</span>
    </Link>
  )
}

const categories = [
  { name: "Pantry Essentials", image: "https://www.milkglasshome.com/wp-content/uploads/2022/04/zero-waste-pantry-staples-1024x538.png", href: "/category/pantry-essentials" },
  { name: "Snacks, Chips, Salsas & Dips", image: "https://www.tasteofhome.com/wp-content/uploads/2018/06/tkp-tortilla-chipsArtboard-2.jpg", href: "/category/snacks" },
  { name: "Desserts", image: "https://www.foodandwine.com/thmb/ckc6L6xKox0WfpfO6dMkuVGPQOY=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/Angel-Food-Cake-with-Three-Berry-Compote-FT-RECIPE0323-541a780b871441e0ab14383ee38acc44.jpg", href: "/category/desserts" },
  { name: "Beverages", image: "https://nawon.com.vn/wp-content/uploads/2024/01/soft-drinks.jpg", href: "/category/beverages" },
  { name: "Supplements", image: "https://images.prismic.io/herohealth/b7f36471-aae3-4348-b182-c858f217b45a_AdobeStock_68751665.jpeg?auto=compress%2Cformat&fit=max&w=3888&h=25926", href: "/category/supplements" },
]

export function CategoryNavComponent() {
  return (
    <div className="py-6 border-b border-gray-200 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Shop By Category</h2>
          <Link href="/categories" className="text-green-600 hover:text-green-800 text-sm flex items-center">
            View All
            <ChevronRight className="ml-1 h-4 w-4" />
          </Link>
        </div>
        <div className="relative">
          <div className="flex overflow-x-auto pb-4 -mx-4 px-4 space-x-8 scrollbar-hide">
            {categories.map((category) => (
              <CategoryItem key={category.name} {...category} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}