'use client'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useFormik } from 'formik';
import { Badge } from "@/components/ui/badge"
import { MagnifyingGlassIcon, Cross1Icon } from "@radix-ui/react-icons"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"
import { CreateProduct, CreateProductRequest, DeleteProduct, GetManagementProducts, ManagementProduct, UpdateProduct } from "@/actions/products"
import { toast } from "react-toastify"
import { Pen, Trash } from "lucide-react"
import { useProductManagementStore } from "@/store/products"

function StockItemRow({ item }: { item: ManagementProduct }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { deleteProduct } = useProductManagementStore()
  return (
    <TableRow key={item.id}>
      <TableCell className="font-medium">{item.name}</TableCell>
      <TableCell className="text-right">{item.quantity}</TableCell>
      <TableCell className="text-right">{item.min}</TableCell>
      <TableCell className="text-right">{item.max}</TableCell>
      <TableCell className="text-right">
        <Badge
          variant={item.quantity < item.min ? "destructive" : item.quantity > item.max ? "secondary" : "default"}
        >
          {item.quantity === 0 ? "Out of Stock" : item.quantity < item.min ? "Low" : item.quantity > item.max ? "High" : "Optimal"}
        </Badge>
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          {/* edit button tha topens a modal for change */}
          <Button
            variant="ghost"
            onClick={() => {
              setIsModalOpen(true)
            }
            }
          >
            <Pen className="h-5 w-5" />
          </Button>
          <Button variant="ghost" onClick={() => {
            toast("Working on it...", { type: "info" });
            DeleteProduct(item.id).then((res) => {
              if (res) {
                toast("Product deleted!", { type: "success" });
                deleteProduct(item.id);
              } else {
                toast("Failed to delete product", { type: "error" });
              }
            }).catch(() => toast("Failed to delete product", { type: "error" }));
          }
          }>
            <Trash className="h-5 w-5" />
          </Button>


        </div>
      </TableCell>
      {/* modal for edit */}
      {isModalOpen && (
        <AddProductModal
          setIsModalOpen={setIsModalOpen}
          initialValues={item}
          mode="edit"
        />
      )}
    </TableRow>
  )
}


type AddModalPropsModes = "add" | "edit"

interface AddModalProps {
  // function to close the modal, passed from the parent, and initial values for the form also passed from the parent
  setIsModalOpen: (isOpen: boolean) => void
  initialValues?: CreateProductRequest | ManagementProduct
  mode: AddModalPropsModes
}


//create add product modal int eh same style as the entire website
const AddProductModal = ({ setIsModalOpen, initialValues = {} as CreateProductRequest, mode }: AddModalProps) => {
  const { updateProduct, addProduct } = useProductManagementStore()
  const addProductForm = useFormik({
    initialValues: {
      name: initialValues.name || "",
      price: initialValues.price || 0,
      current: initialValues.quantity || 0,
      min: initialValues.min || 0,
      max: initialValues.max || 0,
      quantity: initialValues.quantity || 0,
      weight: initialValues.weight || 0,
      description: initialValues.description || "",
      images: 'images' in initialValues ? initialValues.images : [],
      model3d: 'model3d' in initialValues ? initialValues.model3d : null,
    } as CreateProductRequest,
    onSubmit: values => {
      toast("Working on it...", { type: "info" });
      const handleResponse = (res: boolean, successMessage: string, errorMessage: string) => {
        if (res) {
          toast(successMessage, { type: "success" });
          setIsModalOpen(false);
        } else {
          toast(errorMessage, { type: "error" });
        }
      }
      switch (mode) {
        case "add":
          return CreateProduct(values).then((res) => {
            handleResponse(!!res, "Product added!", "Failed to add product")
            addProduct(res.product)
          })
            .catch(() => toast("Failed to add product", { type: "error" }));
        case "edit":
          values.id = initialValues.id;
          return UpdateProduct(values).then((res) => {
            handleResponse(res, "Product updated!", "Failed to update product");
            if (res) {
              updateProduct({
                id: values.id || "",
                name: values.name,
                price: values.price,
                quantity: values.quantity,
                description: values.description,
                weight: values.weight,
                min: values.min,
                max: values.max,
                image_urls: [],
                inserted_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              });
            }
          }).catch(() => toast("Failed to update product", { type: "error" }));
      }
    }
  });

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">{mode === "add" ? "Add" : "Edit"} Product</h2>
          <Cross1Icon className="h-5 w-5 cursor-pointer" onClick={() => setIsModalOpen(false)} />
        </div>

        <form onSubmit={addProductForm.handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="name">Name</label>
              <Input
                id="name"
                type="text"
                required
                {...addProductForm.getFieldProps('name')}
              />
            </div>
            <div>
              <label htmlFor="price">Price</label>
              <Input
                id="price"
                type="number"
                required
                step="0.01"
                min="0"
                {...addProductForm.getFieldProps('price')}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label htmlFor="min">Min Stock</label>
              <Input
                id="min"
                type="number"
                required
                {...addProductForm.getFieldProps('min')}
              />
            </div>
            <div>
              <label htmlFor="max">Max Stock</label>
              <Input
                id="max"
                type="number"
                required
                {...addProductForm.getFieldProps('max')}
              />
            </div>
            <div>
              <label htmlFor="quantity">Quantity</label>
              <Input
                id="quantity"
                type="number"
                required
                {...addProductForm.getFieldProps('quantity')}
              />
            </div>
          </div>

          <div>
            <label htmlFor="weight">Weight</label>
            <Input
              id="weight"
              type="number"
              required
              {...addProductForm.getFieldProps('weight')}
            />
          </div>

          <div>
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              className="h-24 w-full border rounded p-2"
              required
              {...addProductForm.getFieldProps('description')}
            />
          </div>

          {mode === "add" && (
            <div className="space-y-4">
              <div>
                <label htmlFor="images">Images</label>
                <Input
                  id="images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => addProductForm.setFieldValue("images", e.currentTarget.files)}
                />
              </div>
              <div>
                <label htmlFor="model3d">3D Model (OBJ)</label>
                <Input
                  id="model3d"
                  type="file"
                  accept=".usdz"
                  onChange={(e) => addProductForm.setFieldValue("model3d", e.currentTarget.files?.[0])}
                />
              </div>
            </div>
          )}

          <Button type="submit" className="w-full bg-green-600 hover:bg-green-700">
            {mode === "add" ? "Add" : "Update"} Product
          </Button>
        </form>
      </div>
    </div>
  )
}

function ProductRowSkeleton() {
  return (
    <TableRow>
      <TableCell className="animate-pulse">
        <div className="h-6 bg-gray-200 rounded"></div>
      </TableCell>
      <TableCell className="text-right animate-pulse">
        <div className="h-6 bg-gray-200 rounded"></div>
      </TableCell>
      <TableCell className="text-right animate-pulse">
        <div className="h-6 bg-gray-200 rounded"></div>
      </TableCell>
      <TableCell className="text-right animate-pulse">
        <div className="h-6 bg-gray-200 rounded"></div>
      </TableCell>
      <TableCell className="text-right animate-pulse">
        <div className="h-6 bg-gray-200 rounded"></div>
      </TableCell>
      <TableCell className="text-right animate-pulse">
        <div className="h-6 bg-gray-200 rounded"></div>
      </TableCell>
    </TableRow>
  )
}

export function StockManagement({ className }: React.HTMLAttributes<HTMLDivElement>) {
  const { products, setProducts } = useProductManagementStore()
  const [productsFetched, setProductFetched] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [productQuery, setProductQuery] = useState("")

  useEffect(() => {
    GetManagementProducts().then((res) => {
      setProducts(res)
      setProductFetched(true)
      return res;
    }).catch(() => toast("Failed to fetch products", { type: "error" }));
  }, [setProducts])

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(productQuery.toLowerCase())
  )

  const handleAddProductClick = () => {
    setIsModalOpen(true)
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProductQuery(e.target.value)
  }

  return (
    <Card className={cn("w-full max-w-6xl mx-auto", className)}>
      {isModalOpen && <AddProductModal setIsModalOpen={setIsModalOpen} mode="add" />}
      <CardHeader className="">
        <CardTitle className="text-2xl font-bold">Stock Management</CardTitle>
        <CardDescription>
          Monitor and manage your inventory levels across all products
        </CardDescription>
        <div className="flex items-center gap-4 pt-4">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-8"
              value={productQuery}
              onChange={handleSearchChange}
            />
          </div>
          <Button
            className="bg-green-600 hover:bg-green-700"
            onClick={handleAddProductClick}
          >
            Add Product
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product Name</TableHead>
                <TableHead className="text-right">Current Stock</TableHead>
                <TableHead className="text-right">Min Stock</TableHead>
                <TableHead className="text-right">Max Stock</TableHead>
                <TableHead className="text-right">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((item) => (
                <StockItemRow key={item.id} item={item} />
              ))}
              {!productsFetched && (
                <>
                  {[...Array(5)].map((_, index) => (
                    <ProductRowSkeleton key={index} />
                  ))}
                </>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}