import { cookies, headers } from 'next/headers'
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, MapPin, User } from "lucide-react"
import { Me, User as UserBackend } from "@/actions/user";
import { CartButton } from "./cart-panel";
import { getServerSideSession } from '@/actions/session'
import { redirect } from 'next/navigation'

export async function NavbarComponent({ storeName = "WHOLE FOODS MARKET" }: { storeName?: string }) {
  const cookieHeader = cookies();
  const user = await Me(
    await getServerSideSession(cookieHeader)
  );

  // Retrieve the current pathname from the headers
  const headerList = headers();
  const pathname = headerList.get("x-current-path");
  console.log('pathname', pathname);
  if (!!user && user.id && !user.onboarded && !pathname?.includes('onboarding')) {
    console.log('redirecting to onboarding');
    redirect('/authentication/onboarding');
  }

  return (
    <nav className="bg-green-800 text-white p-2">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center">
          <span className="text-2xl font-bold truncate max-w-[200px] sm:max-w-none">{storeName}</span>
        </Link>
        <div className="flex-grow mx-4 relative">
          <Input
            type="text"
            placeholder="Search In-Store Products"
            className="w-full py-2 pl-4 pr-10 rounded-full text-black"
          />
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        </div>
        <div className="flex items-center space-x-4">
          <a href="/find-a-store" className="hidden sm:inline">
            <Button variant="ghost" className="flex items-center">
              <MapPin className="mr-2" size={20} />
              <span className="hidden sm:inline">Find a Store</span>
            </Button>
          </a>

          {!!user && user.id &&
            <a href="/user/addresses" className="hidden sm:inline">
              <Button variant="ghost" className="flex items-center justify-center">
                <User className="mr-2" size={20} />
              </Button>
            </a>
          }

          {!!user && !user.id &&
            <a href="/authentication/signin" className="hidden sm:inline">
              <Button variant="ghost" className="flex items-center justify-center">
                <User className="mr-2" size={20} />
                <span className="hidden sm:inline">Log In</span>
              </Button>
            </a>
          }

          <CartButton />
        </div>
      </div>
    </nav>
  );
}