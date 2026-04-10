import { CategoryNavComponent } from "@/components/category-nav";
import { FilterSidebarComponent } from "@/components/filter-sidebar";
import { Grid } from "@/components/grid";
import { GetProducts } from "../actions/products";
import { cookies } from "next/headers";
import { getServerSideSession } from "../actions/session";
import { FoodItemCard } from "@/components/food-item-card";

export default async function Home() {
  const cookieHeader = cookies();
  const session = await getServerSideSession(cookieHeader);
  let products = await GetProducts(100, 0, session) ?? [];
  if (!Array.isArray(products)) {
    products = [];
  }
  return (
    <div className="sm:px-20">
      <main className="flex flex-col row-start-2 items-center sm:items-start w-full">
        <CategoryNavComponent />
        <div className="flex flex-col sm:flex-row w-full">
          <FilterSidebarComponent className="hidden sm:block" />
          <div className="flex flex-col w-full">
            <Grid>
              {products?.map((product, index) => (
                <FoodItemCard
                  href={`/product/${product.id}`}
                  name={product.name}
                  key={product.id ?? index}
                  price={typeof product.price === 'string' ? parseFloat(product.price) : product.price}
                  image={product.image_url}
                  brand="Organic Farms"
                />
              ))}
            </Grid>
          </div>
        </div>
      </main>
    </div>
  );
}
