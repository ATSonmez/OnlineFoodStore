import { GetProduct } from "@/actions/products"
import { ProductPageComponent } from "@/components/app-product-id-page"

type ProductPageParams = {
    params: Params
}

type Params = {
    id: string
}

export default async function ProductPage({ params }: ProductPageParams) {
    const { id } = params
    const product = await GetProduct(id)
    return product && <ProductPageComponent {...product} />
}